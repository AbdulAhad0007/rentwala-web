import { env } from '@/lib/env';

/**
 * Resolves public storage/asset paths across cloud providers:
 * - When `NEXT_PUBLIC_MEDIA_CDN_URL` is configured (Amazon CloudFront / S3), uses it directly.
 * - Otherwise falls back to Supabase public Storage buckets.
 */
export function resolvePublicMediaUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path) return null;
  const cleanPath = path.replace(/^\/+/, '');
  if (env.aws.mediaCdnUrl) {
    return `${env.aws.mediaCdnUrl}/${bucket}/${cleanPath}`;
  }
  if (!env.configured || env.provider !== 'supabase') return null;
  return `${env.supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${cleanPath}`;
}
