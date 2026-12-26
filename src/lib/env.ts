import type { Msg91WidgetConfig } from '@/lib/shared/types';
import { CANONICAL_DOMAIN } from './site';

/**
 * Centralized environment configuration for `@rentwala/web`.
 * All runtime secrets and endpoints stay inside `.env.local` (or Vercel Environment Variables).
 */
export const env = {
  get supabaseUrl(): string {
    const u = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!u) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set');
    return u;
  },
  get supabaseKey(): string {
    const k = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_ANON_KEY;
    if (!k) throw new Error('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set');
    return k;
  },
  get msg91(): Msg91WidgetConfig {
    const widgetId = process.env.NEXT_PUBLIC_MSG91_WIDGET_ID ?? '';
    const tokenAuth = process.env.NEXT_PUBLIC_MSG91_TOKEN_AUTH ?? '';
    if (!widgetId || !tokenAuth) {
      throw new Error('Mobile OTP widget is not configured (missing NEXT_PUBLIC_MSG91_WIDGET_ID / NEXT_PUBLIC_MSG91_TOKEN_AUTH).');
    }
    return { widgetId, tokenAuth };
  },
  get siteUrl(): string {
    return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || CANONICAL_DOMAIN;
  },
  get gaMeasurementId(): string | null {
    const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
    return id && /^G-[A-Z0-9]+$/.test(id) ? id : null;
  },
  get gtmId(): string | null {
    const id = process.env.NEXT_PUBLIC_GTM_ID?.trim();
    return id && /^GTM-[A-Z0-9]+$/.test(id) ? id : null;
  },
  get clarityId(): string | null {
    const id = process.env.NEXT_PUBLIC_CLARITY_ID?.trim();
    return id && /^[a-z0-9]{6,20}$/i.test(id) ? id : null;
  },
  canonicalUrl: CANONICAL_DOMAIN,
  get configured(): boolean {
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_ANON_KEY),
    );
  },
};
