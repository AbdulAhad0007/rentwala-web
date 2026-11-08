/** Public (browser-safe) configuration. Missing values fail loudly instead of faking a backend. */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const env = {
  get supabaseUrl(): string {
    if (!supabaseUrl) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set');
    return supabaseUrl;
  },
  get supabaseKey(): string {
    if (!supabaseKey) throw new Error('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not set');
    return supabaseKey;
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  configured: Boolean(supabaseUrl && supabaseKey),
};
