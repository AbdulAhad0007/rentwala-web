import 'server-only';
import { env } from '@/lib/env';
import { createAdminClient } from '@/lib/supabase/admin';

export interface ContactSubmission {
  name: string;
  email: string;
  subject: string;
  message: string;
  ipHash: string;
}

/**
 * Persists a validated contact inquiry via the configured backend provider:
 * - `DATA_PROVIDER=aws`: posts to `AWS_CONTACT_WEBHOOK_URL` (e.g. API Gateway -> Lambda + Amazon SES/DynamoDB).
 * - `DATA_PROVIDER=supabase`: writes to `public.contact_inquiries` via service role.
 */
export async function persistContactInquiry(entry: ContactSubmission): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
  if (env.provider === 'aws') {
    if (!env.aws.contactWebhookUrl) {
      return { ok: false, status: 503, message: 'Contact form AWS webhook is not configured. Please email support directly.' };
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (env.aws.apiKey) headers['x-api-key'] = env.aws.apiKey;
      const res = await fetch(env.aws.contactWebhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(entry),
        signal: AbortSignal.timeout(6000),
        cache: 'no-store',
      });
      if (!res.ok) return { ok: false, status: 502, message: 'Could not deliver inquiry right now. Please email us directly.' };
      return { ok: true };
    } catch {
      return { ok: false, status: 502, message: 'Could not deliver inquiry right now. Please email us directly.' };
    }
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      status: 503,
      message: 'Contact form backend is not configured on this environment. Please email support directly.',
    };
  }

  const sb = createAdminClient();
  const { error } = await sb.from('contact_inquiries').insert({
    name: entry.name,
    email: entry.email,
    subject: entry.subject,
    message: entry.message,
    ip_hash: entry.ipHash,
  });

  if (error) {
    console.error('[contact] insert failed:', error.message);
    return { ok: false, status: 502, message: 'We could not save your message right now. Please email us directly.' };
  }

  return { ok: true };
}
