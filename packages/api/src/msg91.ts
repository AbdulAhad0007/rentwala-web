import { ApiError, throwIfError, unwrap, type RentWalaClient } from './client';

const MSG91_WIDGET_BASE = 'https://control.msg91.com/api/v5/widget';

export interface Msg91WidgetConfig {
  widgetId: string;
  tokenAuth: string;
}

export interface Msg91SendResult {
  reqId: string;
  /** Present if MSG91 verified the user invisibly via telecom session. */
  autoAccessToken?: string;
}

interface EdgeResult<T> {
  ok?: boolean;
  error?: { code?: string; message?: string };
  identifier?: string;
  tokenHash?: string;
  access_token?: string;
  refresh_token?: string;
  phone?: string;
  data?: T;
}

interface Msg91WidgetResponse {
  type?: string;
  status?: string;
  message?: string;
  code?: string | number;
  invisibleVerified?: boolean;
  'access-token'?: string;
}

async function invokeMsg91Edge(sb: RentWalaClient, body: Record<string, unknown>): Promise<EdgeResult<unknown>> {
  const { data, error } = await sb.functions.invoke<EdgeResult<unknown>>('msg91-otp-auth', { body });
  if (error) {
    throw new ApiError(
      { code: 'msg91_edge_error', message: error.message || 'OTP service unavailable. Please try again.', retryable: true },
      error,
    );
  }
  if (!data?.ok) {
    const code = data?.error?.code ?? 'msg91_failed';
    const message = data?.error?.message ?? 'OTP request failed.';
    const retryable = code === 'rate_limited' || code === 'unavailable';
    throw new ApiError({ code, message, retryable }, data);
  }
  return data;
}

async function callMsg91Widget(endpoint: 'sendOtp' | 'retryOtp' | 'verifyOtp', body: Record<string, unknown>): Promise<Msg91WidgetResponse> {
  let res: Response;
  try {
    res = await fetch(`${MSG91_WIDGET_BASE}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (e) {
    throw new ApiError({ code: 'network_error', message: 'Could not reach OTP provider. Check your internet connection.', retryable: true }, e);
  }
  const text = await res.text();
  let json: Msg91WidgetResponse = {};
  try {
    json = JSON.parse(text) as Msg91WidgetResponse;
  } catch {
    throw new ApiError({ code: 'provider_bad_response', message: 'Unexpected response from OTP provider.', retryable: true }, text);
  }
  const ok = res.ok && (json.type === 'success' || json.status === 'success');
  if (!ok) {
    const msg = typeof json.message === 'string' && json.message ? json.message : `OTP request failed (HTTP ${res.status})`;
    throw new ApiError({ code: String(json.code ?? 'msg91_widget_error'), message: msg, retryable: false }, json);
  }
  return json;
}

function logDeliveryBestEffort(sb: RentWalaClient, phoneE164: string, status: 'sent' | 'failed', extra?: { reqId?: string; errorMessage?: string }) {
  void sb.functions.invoke('msg91-otp-auth', {
    body: { action: 'log-send', phone: phoneE164, status, ...extra },
  }).catch(() => undefined);
}

/**
 * Step 1 (login or verify): validates rate limits + account rules on Supabase Edge,
 * triggers MSG91 OTP Widget SMS delivery, and returns the reqId needed for retry/verify.
 */
export async function sendMsg91Otp(
  sb: RentWalaClient,
  cfg: Msg91WidgetConfig,
  phoneE164: string,
  mode: 'login' | 'verify' | 'reset',
): Promise<Msg91SendResult> {
  const pre = await invokeMsg91Edge(sb, { action: 'precheck', mode, phone: phoneE164 });
  const identifier = pre.identifier ?? phoneE164.replace(/\D/g, '');
  try {
    const res = await callMsg91Widget('sendOtp', {
      widgetId: cfg.widgetId,
      tokenAuth: cfg.tokenAuth,
      identifier,
    });
    const reqId = typeof res.message === 'string' ? res.message : '';
    logDeliveryBestEffort(sb, phoneE164, 'sent', { reqId });
    return {
      reqId,
      autoAccessToken: res.invisibleVerified && res['access-token'] ? res['access-token'] : undefined,
    };
  } catch (e) {
    logDeliveryBestEffort(sb, phoneE164, 'failed', {
      errorMessage: e instanceof Error ? e.message : 'Send failed',
    });
    throw e;
  }
}

/** Resends the OTP via SMS for an active MSG91 widget reqId. */
export async function retryMsg91Otp(cfg: Msg91WidgetConfig, reqId: string): Promise<void> {
  await callMsg91Widget('retryOtp', {
    widgetId: cfg.widgetId,
    tokenAuth: cfg.tokenAuth,
    reqId,
    retryChannel: 11, // SMS
  });
}

/** Verifies the OTP entered by the user with MSG91 Widget and returns the JWT access token. */
export async function verifyMsg91WidgetCode(cfg: Msg91WidgetConfig, reqId: string, otp: string): Promise<string> {
  const res = await callMsg91Widget('verifyOtp', {
    widgetId: cfg.widgetId,
    tokenAuth: cfg.tokenAuth,
    reqId,
    otp,
  });
  const token = res['access-token'] ?? (typeof res.message === 'string' ? res.message : '');
  if (!token) {
    throw new ApiError({ code: 'missing_token', message: 'OTP verification did not return a token.', retryable: false }, res);
  }
  return token;
}

/** Exchanges a verified MSG91 access token for a real Supabase session (existing or newly created phone user). */
export async function completeMsg91Login(sb: RentWalaClient, phoneE164: string, accessToken: string) {
  const res = await invokeMsg91Edge(sb, {
    action: 'complete-login',
    phone: phoneE164,
    accessToken,
  });
  if (res.tokenHash) {
    return unwrap(await sb.auth.verifyOtp({ token_hash: res.tokenHash, type: 'magiclink' }));
  }
  if (res.access_token && res.refresh_token) {
    return unwrap(await sb.auth.setSession({ access_token: res.access_token, refresh_token: res.refresh_token }));
  }
  throw new ApiError({ code: 'session_failed', message: 'Could not complete mobile login.', retryable: false }, res);
}

/** Verifies a logged-in user's mobile number in Supabase Auth using a verified MSG91 access token. */
export async function completeMsg91PhoneVerify(sb: RentWalaClient, phoneE164: string, accessToken: string): Promise<void> {
  await invokeMsg91Edge(sb, {
    action: 'complete-verify',
    phone: phoneE164,
    accessToken,
  });
  throwIfError((await sb.auth.refreshSession()).error);
}

/**
 * Verifies a registered user's phone OTP for forgot-password reset and establishes
 * a real authenticated session so they can either set a new password or skip straight in.
 */
export async function completeMsg91PasswordReset(sb: RentWalaClient, phoneE164: string, accessToken: string) {
  const res = await invokeMsg91Edge(sb, {
    action: 'complete-reset',
    phone: phoneE164,
    accessToken,
  });
  if (res.tokenHash) {
    return unwrap(await sb.auth.verifyOtp({ token_hash: res.tokenHash, type: 'magiclink' }));
  }
  if (res.access_token && res.refresh_token) {
    return unwrap(await sb.auth.setSession({ access_token: res.access_token, refresh_token: res.refresh_token }));
  }
  throw new ApiError({ code: 'session_failed', message: 'Could not verify account for password reset.', retryable: false }, res);
}
