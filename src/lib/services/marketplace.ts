import 'server-only';
import type { Category, ListingSearchResult } from '@/lib/shared/types';
import type { SearchParamsInput } from '@/lib/shared/types';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/server';

const AWS_TIMEOUT_MS = 6000;

function awsHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json' };
  if (env.aws.apiKey) headers['x-api-key'] = env.aws.apiKey;
  return headers;
}

const toIso = (v: Date | string | undefined) => (v == null ? null : typeof v === 'string' ? v : v.toISOString());

/**
 * Cloud-portable catalog reader:
 * - `DATA_PROVIDER=supabase` (default): calls Supabase RPC `get_categories_with_counts`.
 * - `DATA_PROVIDER=aws`: calls `${AWS_API_BASE_URL}/v1/categories` (Amazon API Gateway / ECS / RDS).
 */
export async function getPublicCategories(): Promise<{ data: Category[]; error: boolean }> {
  if (!env.configured) return { data: [], error: true };

  if (env.provider === 'aws') {
    try {
      const res = await fetch(`${env.aws.apiBaseUrl}/v1/categories`, {
        headers: awsHeaders(),
        signal: AbortSignal.timeout(AWS_TIMEOUT_MS),
        next: { revalidate: 300 },
      });
      if (!res.ok) return { data: [], error: true };
      const json = (await res.json()) as { categories?: Category[] } | Category[];
      const data = Array.isArray(json) ? json : (json.categories ?? []);
      return { data, error: false };
    } catch {
      return { data: [], error: true };
    }
  }

  try {
    const sb = await createClient();
    const { data, error } = await sb.rpc('get_categories_with_counts');
    if (error) return { data: [], error: true };
    return { data: (data ?? []) as Category[], error: false };
  } catch {
    return { data: [], error: true };
  }
}

/**
 * Cloud-portable public listing search:
 * - `DATA_PROVIDER=supabase` (default): calls Supabase RPC `search_listings`.
 * - `DATA_PROVIDER=aws`: posts filters to `${AWS_API_BASE_URL}/v1/listings/search`.
 */
export async function searchPublicListings(input: SearchParamsInput): Promise<{ data: ListingSearchResult[]; error: boolean }> {
  if (!env.configured) return { data: [], error: true };

  if (env.provider === 'aws') {
    try {
      const res = await fetch(`${env.aws.apiBaseUrl}/v1/listings/search`, {
        method: 'POST',
        headers: awsHeaders(),
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(AWS_TIMEOUT_MS),
        cache: 'no-store',
      });
      if (!res.ok) return { data: [], error: true };
      const json = (await res.json()) as { listings?: ListingSearchResult[] } | ListingSearchResult[];
      const data = Array.isArray(json) ? json : (json.listings ?? []);
      return { data, error: false };
    } catch {
      return { data: [], error: true };
    }
  }

  try {
    const sb = await createClient();
    const { data, error } = await sb.rpc('search_listings', {
      p_lat: input.lat,
      p_lng: input.lng,
      p_radius_m: input.radius_m ?? 5000,
      p_start: toIso(input.start_at),
      p_end: toIso(input.end_at),
      p_duration_minutes: input.duration_minutes ?? null,
      p_category_ids: input.category_ids?.length ? input.category_ids : null,
      p_min_price_paise: input.min_price_paise ?? null,
      p_max_price_paise: input.max_price_paise ?? null,
      p_query: input.query || null,
      p_limit: input.limit ?? 200,
      p_offset: input.offset ?? 0,
    });
    if (error) return { data: [], error: true };
    return { data: (data ?? []) as ListingSearchResult[], error: false };
  } catch {
    return { data: [], error: true };
  }
}
