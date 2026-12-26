export interface RetryOptions {
  /** Maximum attempts including the first call (default 3). */
  maxAttempts?: number;
  /** Initial backoff delay in milliseconds before jitter (default 250ms). */
  baseDelayMs?: number;
  /** Maximum backoff delay cap in milliseconds (default 4000ms). */
  maxDelayMs?: number;
  /** Jitter fraction in [0, 0.5] applied symmetrically (default 0.25). */
  jitterRatio?: number;
  /** Custom predicate deciding whether an error should be retried. */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Optional AbortSignal to cancel pending retry waits immediately. */
  signal?: AbortSignal;
}

const RETRYABLE_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

/**
 * Identifies transient network, timeout, or upstream 5xx/429 failures safe to retry
 * for IDEMPOTENT read/lookup operations. Never use blindly for financial or booking mutations.
 */
export function isRetryableNetworkError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  if ('issues' in error && Array.isArray((error as { issues?: unknown[] }).issues)) return false;

  const rec = error as { name?: unknown; message?: unknown; code?: unknown; status?: unknown };
  if (typeof rec.status === 'number') {
    return RETRYABLE_HTTP_STATUSES.has(rec.status);
  }
  if (rec.name === 'AbortError' || rec.name === 'TimeoutError') return true;

  const code = typeof rec.code === 'string' ? rec.code.toUpperCase() : '';
  if (code === 'ETIMEDOUT' || code === 'ECONNRESET' || code === 'ECONNABORTED' || code === 'ENOTFOUND' || code === '57P01' || code === '53300') {
    return true;
  }

  const msg = typeof rec.message === 'string' ? rec.message.toLowerCase() : '';
  return (
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('fetch failed') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('temporarily unavailable') ||
    msg.includes('service unavailable') ||
    msg.includes('too many requests')
  );
}

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason ?? new Error('Aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason ?? new Error('Aborted'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Executes an idempotent async operation with controlled exponential backoff + jitter.
 */
export async function withRetry<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const maxAttempts = Math.max(1, Math.min(options.maxAttempts ?? 3, 6));
  const baseDelayMs = Math.max(10, options.baseDelayMs ?? 250);
  const maxDelayMs = Math.max(baseDelayMs, options.maxDelayMs ?? 4000);
  const jitterRatio = Math.max(0, Math.min(options.jitterRatio ?? 0.25, 0.5));
  const shouldRetry = options.shouldRetry ?? isRetryableNetworkError;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (options.signal?.aborted) {
      throw options.signal.reason ?? new Error('Aborted');
    }
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt >= maxAttempts || !shouldRetry(error, attempt)) {
        throw error;
      }
      const rawDelay = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
      const jitterFactor = 1 + (Math.random() * 2 - 1) * jitterRatio;
      await waitWithSignal(Math.round(rawDelay * jitterFactor), options.signal);
    }
  }
  throw lastError;
}
