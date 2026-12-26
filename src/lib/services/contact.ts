import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';

export interface ContactSubmission {
  name: string;
  email: string;
  subject: string;
  message: string;
  ipHash: string;
}

/**
 * Persists website contact inquiries into Supabase `public.contact_inquiries`
 * so the staff team can review and manage them under Admin Panel -> Leads.
 */
export async function persistContactInquiry(
  entry: ContactSubmission,
): Promise<{ ok: true } | { ok: false; status: number; message: string }> {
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
