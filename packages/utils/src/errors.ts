/**
 * Maps Postgres / RPC errors (raised with HINT codes in the migrations) to
 * user-facing messages. Unknown errors keep a generic message — never a fake success.
 */
export interface AppError {
  code: string;
  message: string;
  retryable: boolean;
}

const HINT_MESSAGES: Record<string, string> = {
  profile_incomplete: 'Please complete your profile to continue.',
  already_booked: 'That time is already booked. Try a different time.',
  outside_available_hours: 'The space is not available during those hours.',
  owner_blocked: 'The owner has blocked those dates.',
  below_min_duration: 'That is shorter than the minimum rental duration.',
  above_max_duration: 'That is longer than the maximum rental duration.',
  after_available_until: 'The listing is not available that late.',
  before_available_from: 'The listing is not available that early.',
  start_in_past: 'The start time has already passed.',
  not_active: 'This listing is not currently available.',
  own_listing: 'You cannot book your own listing.',
  duplicate: 'You already have a pending request for this time.',
  rate_limited: 'You have too many pending requests. Wait for owners to respond.',
  not_pending: 'This request has already been handled.',
  expired: 'This request has expired.',
  owner_unverified: 'The owner must complete identity verification first.',
  documents_required: 'Upload at least one identity document first.',
  not_confirmed: 'Contact details are shared once the booking is confirmed.',
  reason_required: 'Please provide a reason.',
  payment_provider_not_configured: 'Online payments are not available yet.',
};

interface PostgrestLikeError {
  code?: string;
  message?: string;
  hint?: string | null;
  details?: string | null;
  status?: number;
}

export function toAppError(err: unknown): AppError {
  const e = (err ?? {}) as PostgrestLikeError & { name?: string };
  const msg = e.message ?? '';
  // Distinguish explicit offline / disconnected messages vs timeouts vs backend 5xx vs generic transport drops.
  if (e.name === 'OfflineError' || /no internet|internet connection appears to be offline|err_internet_disconnected|you are offline/i.test(msg)) {
    return { code: 'offline', message: 'No internet connection. Please check your internet connection.', retryable: true };
  }
  if (e.name === 'AbortError' || e.name === 'TimeoutError' || /timed? ?out|request timeout/i.test(msg)) {
    return { code: 'timeout', message: 'Request timed out. Check your connection and try again.', retryable: true };
  }
  if (/network request failed|network error|fetch failed|failed to fetch|load failed|econnreset|enotfound/i.test(msg)) {
    return { code: 'network', message: 'Network error. Check your connection and try again.', retryable: true };
  }
  // Supabase Auth errors (AuthApiError etc.) carry user-facing messages, including the
  // ones returned by the Send SMS hook ("OTP turned off", "too many requests", ...).
  if ((e as { __isAuthError?: boolean }).__isAuthError || /^Auth\w*Error$/.test(e.name ?? '')) {
    const status = e.status ?? 0;
    return {
      code: e.code || 'auth_error',
      message: e.message || 'Authentication failed. Please try again.',
      retryable: status === 429 || status >= 500,
    };
  }
  if (e.hint && HINT_MESSAGES[e.hint]) {
    return { code: e.hint, message: HINT_MESSAGES[e.hint]!, retryable: false };
  }
  if (e.status === 502 || e.status === 503 || e.status === 504 || /service unavailable|bad gateway|gateway timeout/i.test(msg)) {
    return { code: 'service_unavailable', message: 'RentWala servers are temporarily busy. Please try again shortly.', retryable: true };
  }
  if (e.status === 429) {
    return { code: 'rate_limited', message: 'Too many requests. Please wait a moment and try again.', retryable: true };
  }
  if (e.code === '42501' || e.status === 403) {
    return { code: 'forbidden', message: 'You do not have permission to do that.', retryable: false };
  }
  if (e.code === '28000' || e.status === 401) {
    return { code: 'unauthenticated', message: 'Please sign in again.', retryable: false };
  }
  if (e.code === 'P0002') return { code: 'not_found', message: e.message ?? 'Not found.', retryable: false };
  if (e.code === 'P0001' || e.code === '22023') return { code: 'invalid', message: e.message ?? 'Invalid request.', retryable: false };
  return { code: 'unknown', message: 'Something went wrong. Please try again.', retryable: true };
}

export function isConnectivityAppError(err: AppError): boolean {
  return err.code === 'offline' || err.code === 'network' || err.code === 'timeout' || err.code === 'service_unavailable';
}
