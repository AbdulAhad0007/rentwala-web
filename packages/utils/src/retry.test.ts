import { describe, expect, it, vi } from 'vitest';
import { isRetryableNetworkError, withRetry } from './retry';

describe('retry & backoff resilience', () => {
  it('classifies transient network and 5xx errors as retryable, while rejecting 4xx/validation errors', () => {
    expect(isRetryableNetworkError(new TypeError('Network request failed'))).toBe(true);
    expect(isRetryableNetworkError({ status: 503, message: 'Service Unavailable' })).toBe(true);
    expect(isRetryableNetworkError({ status: 429, message: 'Rate limited' })).toBe(true);
    expect(isRetryableNetworkError({ name: 'AbortError', message: 'Aborted' })).toBe(true);

    expect(isRetryableNetworkError({ status: 400, message: 'Bad request' })).toBe(false);
    expect(isRetryableNetworkError({ status: 401, message: 'Unauthorized' })).toBe(false);
    expect(isRetryableNetworkError({ status: 404, message: 'Not found' })).toBe(false);
    expect(isRetryableNetworkError({ issues: [{ message: 'Invalid UUID' }] })).toBe(false);
  });

  it('retries transient failures up to maxAttempts and resolves cleanly once recovered', async () => {
    let calls = 0;
    const result = await withRetry(
      async () => {
        calls += 1;
        if (calls < 3) throw new TypeError('Network request failed');
        return 'ok';
      },
      { maxAttempts: 3, baseDelayMs: 10, maxDelayMs: 25, jitterRatio: 0.2 },
    );

    expect(result).toBe('ok');
    expect(calls).toBe(3);
  });

  it('does not retry non-retryable client validation/authorization errors', async () => {
    const fn = vi.fn().mockRejectedValue({ status: 403, message: 'Forbidden' });
    await expect(withRetry(fn, { maxAttempts: 4, baseDelayMs: 10 })).rejects.toMatchObject({ status: 403 });
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('aborts pending retry backoff immediately when AbortSignal triggers', async () => {
    const ctrl = new AbortController();
    const fn = vi.fn().mockRejectedValue(new TypeError('fetch failed'));

    const pending = withRetry(fn, { maxAttempts: 4, baseDelayMs: 200, signal: ctrl.signal });
    setTimeout(() => ctrl.abort(new Error('cancelled-by-caller')), 15);

    await expect(pending).rejects.toThrow('cancelled-by-caller');
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
