/**
 * Payment client. Talks ONLY to our Edge Functions; provider secrets never reach
 * the client. When no provider is configured the function responds 503 with
 * `payment_provider_not_configured` and this surfaces as an error — there is no
 * simulated success path.
 */
import type { PaymentTransaction } from '@rentwala/shared-types';
import { ApiError, unwrap, type RentWalaClient } from './client';

export interface PaymentOrder {
  provider: 'razorpay' | 'cashfree';
  order_id: string;
  amount_paise: number;
  currency: string;
  /** Public key / app id the provider checkout SDK needs (never a secret). */
  public_key: string;
  booking_id: string;
}

export async function createPaymentOrder(sb: RentWalaClient, bookingId: string): Promise<PaymentOrder> {
  const { data, error } = await sb.functions.invoke<PaymentOrder>('payments-create-order', {
    body: { booking_id: bookingId },
  });
  if (error) {
    let code = 'payment_error';
    let message = 'Could not start payment.';
    try {
      const ctx = (error as { context?: Response }).context;
      const body = ctx ? ((await ctx.json()) as { error?: string; message?: string }) : null;
      if (body?.error) code = body.error;
      if (body?.message) message = body.message;
    } catch {
      /* keep defaults */
    }
    throw new ApiError({ code, message, retryable: code !== 'payment_provider_not_configured' }, error);
  }
  if (!data) throw new ApiError({ code: 'payment_error', message: 'Could not start payment.', retryable: true }, null);
  return data;
}

export async function getBookingPayments(sb: RentWalaClient, bookingId: string): Promise<PaymentTransaction[]> {
  return (
    unwrap(
      await sb.from('payment_transactions').select('*').eq('booking_id', bookingId).order('created_at', { ascending: false }),
    ) ?? []
  );
}

export async function arePaymentsEnabled(sb: RentWalaClient): Promise<boolean> {
  const rows = unwrap(
    await sb.from('platform_settings').select('value').eq('key', 'payments_enabled').maybeSingle<{ value: unknown }>(),
  );
  return rows?.value === true;
}
