import type { Msg91WidgetConfig } from '@/lib/shared/types';
import { CANONICAL_DOMAIN } from './site';

export type DataBackendProvider = 'supabase' | 'aws';

/**
 * Centralized environment configuration.
 * All keys and endpoints MUST be supplied via `.env.local` (or Vercel/AWS Secrets Manager),
 * never hardcoded in source control. Supports switching `DATA_PROVIDER=supabase|aws`.
 */
export const env = {
  get provider(): DataBackendProvider {
    return process.env.DATA_PROVIDER === 'aws' ? 'aws' : 'supabase';
  },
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
  aws: {
    get region(): string {
      return process.env.AWS_REGION ?? 'ap-south-1';
    },
    get apiBaseUrl(): string {
      return process.env.AWS_API_BASE_URL?.replace(/\/$/, '') ?? '';
    },
    get apiKey(): string {
      return process.env.AWS_API_KEY ?? '';
    },
    get contactWebhookUrl(): string {
      return process.env.AWS_CONTACT_WEBHOOK_URL ?? '';
    },
    get mediaCdnUrl(): string {
      return process.env.NEXT_PUBLIC_MEDIA_CDN_URL?.replace(/\/$/, '') ?? '';
    },
  },
  get siteUrl(): string {
    return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || CANONICAL_DOMAIN;
  },
  canonicalUrl: CANONICAL_DOMAIN,
  get configured(): boolean {
    if (this.provider === 'aws') return Boolean(this.aws.apiBaseUrl);
    return Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_ANON_KEY),
    );
  },
};
