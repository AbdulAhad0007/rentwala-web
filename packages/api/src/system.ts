import type { RentWalaClient } from './client';

export type LogSource = 'app' | 'web' | 'admin';
export type LogLevel = 'info' | 'warn' | 'error';

let sent = 0;
let windowStart = 0;

const SENSITIVE_KEY_RE = /(password|token|otp|secret|authkey|api[_-]?key|authorization|cookie|aadhaar|pan|bank|account_number|ifsc|phone|mobile|email|session)/i;

export function sanitizeLogMessage(raw: string): string {
  return raw
    .replace(/[\x00-\x1F\x7F]+/g, ' ')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/g, '[jwt-redacted]')
    .replace(/(password|token|otp|secret|authkey|api_key)\s*[:=]\s*\S+/gi, '$1=[redacted]')
    .replace(/\b(?:\+?91[\s-]?)?[6-9]\d{9}\b/g, '[phone-redacted]')
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email-redacted]')
    .slice(0, 2000);
}

export function sanitizeLogContext(context: Record<string, unknown>, depth = 0): Record<string, unknown> {
  if (depth > 3) return { truncated: true };
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(context).slice(0, 30)) {
    if (SENSITIVE_KEY_RE.test(key)) {
      out[key] = '[redacted]';
    } else if (typeof val === 'string') {
      out[key] = sanitizeLogMessage(val).slice(0, 500);
    } else if (typeof val === 'number' || typeof val === 'boolean' || val === null) {
      out[key] = val;
    } else if (val && typeof val === 'object' && !Array.isArray(val)) {
      out[key] = sanitizeLogContext(val as Record<string, unknown>, depth + 1);
    } else if (Array.isArray(val)) {
      out[key] = val.slice(0, 10).map((item) => (typeof item === 'string' ? sanitizeLogMessage(item).slice(0, 120) : item));
    }
  }
  return out;
}

/**
 * Reports a client-side event to public.system_logs (shown live in the admin panel).
 * Never throws and is rate-limited locally (max 20 / minute) on top of the server limit.
 */
export async function logClientEvent(sb: RentWalaClient, source: LogSource, level: LogLevel, message: string, context: Record<string, unknown> = {}) {
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    sent = 0;
  }
  if (++sent > 20) return;
  try {
    await sb.rpc('log_client_event', {
      p_level: level,
      p_source: source,
      p_message: sanitizeLogMessage(message),
      p_context: sanitizeLogContext(context),
    });
  } catch {
    /* logging must never break the app */
  }
}

export function errorToContext(e: unknown): { message: string; context: Record<string, unknown> } {
  if (e instanceof Error) return { message: e.message || e.name, context: { name: e.name, stack: e.stack?.split('\n').slice(0, 8).join('\n') } };
  return { message: typeof e === 'string' ? e : JSON.stringify(e)?.slice(0, 500) ?? 'Unknown error', context: {} };
}
