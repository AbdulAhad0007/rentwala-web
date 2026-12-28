import type { SupabaseClient } from '@supabase/supabase-js';
import type { Category, ListingDetail, ListingSearchResult } from './shared-types';
import { getElasticsearch, type EsSearchQuery, type EsSuggestion } from './elasticsearch';
import { formatPgVectorLiteral, getEmbeddingService } from './embeddings';
import { recordDbQuery } from './metrics';
import { getRedis, hashKeyPart } from './redis';

export type DiscoveryMode = 'auto' | 'keyword' | 'semantic';

export interface DiscoverySearchRequest {
  query?: string;
  city?: string;
  locality?: string;
  lat?: number;
  lng?: number;
  radiusM?: number;
  startAt?: string;
  endAt?: string;
  durationMinutes?: number;
  categoryIds?: string[];
  minPricePaise?: number;
  maxPricePaise?: number;
  sort?: 'relevance' | 'distance' | 'price_asc' | 'price_desc' | 'rating';
  mode?: DiscoveryMode;
  limit?: number;
  offset?: number;
}

export interface DiscoverySearchResponse {
  results: ListingSearchResult[];
  suggestions?: EsSuggestion[];
  source: 'elasticsearch' | 'pgvector' | 'postgres' | 'hybrid';
  cacheHit: boolean;
  degraded: boolean;
  degradedReason?: string;
  syncLagPending?: number | null;
  timingMs: number;
}

export function looksNaturalLanguageQuery(q: string | undefined): boolean {
  if (!q) return false;
  const trimmed = q.trim();
  const wordCount = trimmed.split(/\s+/).length;
  return (
    wordCount >= 4 ||
    /\b(find|need|want|looking|show|near me|similar|affordable|cheap|small|spacious|spacy|under)\b/i.test(trimmed)
  );
}

/**
 * Unified server-side rental discovery pipeline:
 * 1. Check Redis versioned cache-aside key.
 * 2. When time-window availability filtering is required -> Postgres PostGIS + availability engine is authoritative.
 * 3. For natural-language semantic mode -> pgvector `search_listings_semantic` (with keyword/ES fallback).
 * 4. For full-text / typo-tolerant / category / price / geo discovery -> Elasticsearch (with Postgres fallback).
 */
export async function searchRentalListings(
  sb: SupabaseClient,
  req: DiscoverySearchRequest,
): Promise<DiscoverySearchResponse> {
  const startedAt = performance.now();
  const redis = getRedis();
  const es = getElasticsearch();
  const embeddings = getEmbeddingService();

  const searchVersion = await redis.getScopeVersion('search');
  const cacheKey = `rw:search:v${searchVersion}:${hashKeyPart(req)}`;

  // Never serve cached availability results too long: 45s TTL + invalidated on listing/booking writes.
  const ttlSeconds = req.startAt || req.endAt || req.durationMinutes ? 20 : 45;

  let executionSource: DiscoverySearchResponse['source'] = 'postgres';
  let degraded = false;
  let degradedReason: string | undefined;

  const { value, cacheHit } = await redis.getOrSet<Omit<DiscoverySearchResponse, 'cacheHit' | 'timingMs'>>(
    cacheKey,
    ttlSeconds,
    async () => {
      const wantsAvailabilityCheck = Boolean(req.startAt || req.endAt || req.durationMinutes);
      const wantsSemantic =
        !wantsAvailabilityCheck &&
        Boolean(req.query?.trim()) &&
        (req.mode === 'semantic' || (req.mode === 'auto' && looksNaturalLanguageQuery(req.query)));

      // Branch A: Semantic pgvector search (natural language queries without live date-slot locks)
      if (wantsSemantic && embeddings.isConfigured()) {
        try {
          const vec = await embeddings.getQueryEmbeddingCached(req.query!);
          if (vec) {
            const t0 = performance.now();
            const { data, error } = await sb.rpc('search_listings_semantic', {
              p_query_embedding: formatPgVectorLiteral(vec.vector),
              p_lat: req.lat ?? null,
              p_lng: req.lng ?? null,
              p_radius_m: req.radiusM ?? 25000,
              p_category_ids: req.categoryIds?.length ? req.categoryIds : null,
              p_min_price_paise: req.minPricePaise ?? null,
              p_max_price_paise: req.maxPricePaise ?? null,
              p_limit: Math.min(req.limit ?? 24, 60),
            });
            recordDbQuery(performance.now() - t0);
            if (!error && Array.isArray(data) && data.length > 0) {
              executionSource = 'pgvector';
              return {
                results: data as ListingSearchResult[],
                source: executionSource,
                degraded: false,
              };
            }
          }
        } catch (err) {
          degraded = true;
          degradedReason = err instanceof Error ? err.message : 'Vector search fallback to keyword search';
        }
      }

      // Branch B: Elasticsearch full-text / typo-tolerant / facet / geo discovery
      if (!wantsAvailabilityCheck && es.isConfigured) {
        try {
          const esQuery: EsSearchQuery = {
            query: req.query,
            city: req.city,
            locality: req.locality,
            lat: req.lat,
            lng: req.lng,
            radiusM: req.radiusM ?? 15000,
            categoryIds: req.categoryIds,
            minPricePaise: req.minPricePaise,
            maxPricePaise: req.maxPricePaise,
            onlyAvailableNow: true,
            sort: req.sort,
            limit: req.limit ?? 50,
            offset: req.offset ?? 0,
          };
          const esRes = await es.searchListings(esQuery);
          executionSource = 'elasticsearch';
          return {
            results: esRes.rows,
            source: executionSource,
            degraded: false,
          };
        } catch (err) {
          degraded = true;
          degradedReason = err instanceof Error ? err.message : 'Elasticsearch unavailable; fell back to Postgres';
        }
      }

      // Branch C: Authoritative PostgreSQL PostGIS + availability search RPC
      const t0 = performance.now();
      const lat = req.lat ?? 28.6139; // Default India NCR center when searching text-only via Postgres fallback
      const lng = req.lng ?? 77.209;
      const radiusM = req.lat != null && req.lng != null ? (req.radiusM ?? 10000) : 100000;
      const { data, error } = await sb.rpc('search_listings', {
        p_lat: lat,
        p_lng: lng,
        p_radius_m: radiusM,
        p_start: req.startAt ?? null,
        p_end: req.endAt ?? null,
        p_duration_minutes: req.durationMinutes ?? null,
        p_category_ids: req.categoryIds?.length ? req.categoryIds : null,
        p_min_price_paise: req.minPricePaise ?? null,
        p_max_price_paise: req.maxPricePaise ?? null,
        p_query: [req.query, req.locality, req.city].filter(Boolean).join(' ') || null,
        p_limit: Math.min(req.limit ?? 50, 200),
        p_offset: req.offset ?? 0,
      });
      recordDbQuery(performance.now() - t0);
      if (error) {
        throw new Error(error.message || 'Database search failed');
      }
      executionSource = 'postgres';
      return {
        results: (data ?? []) as ListingSearchResult[],
        source: executionSource,
        degraded,
        degradedReason,
      };
    },
  );

  return {
    ...value,
    cacheHit,
    timingMs: Math.round((performance.now() - startedAt) * 100) / 100,
  };
}

export async function autocompleteListings(
  sb: SupabaseClient,
  prefix: string,
  limit = 8,
): Promise<{ suggestions: EsSuggestion[]; source: 'elasticsearch' | 'postgres'; cacheHit: boolean }> {
  const q = prefix.trim();
  if (q.length < 2) return { suggestions: [], source: 'postgres', cacheHit: false };

  const redis = getRedis();
  const es = getElasticsearch();
  const ver = await redis.getScopeVersion('search');
  const key = `rw:ac:v${ver}:${hashKeyPart({ q: q.toLowerCase(), limit })}`;

  const { value, cacheHit } = await redis.getOrSet<{ suggestions: EsSuggestion[]; source: 'elasticsearch' | 'postgres' }>(
    key,
    60,
    async () => {
      if (es.isConfigured) {
        try {
          const suggestions = await es.autocomplete(q, limit);
          return { suggestions, source: 'elasticsearch' };
        } catch {
          /* fall back to Postgres ILIKE prefix query */
        }
      }

      const t0 = performance.now();
      const safeLike = q.replace(/[%_\\]/g, '\\$&');
      const { data, error } = await sb
        .from('rental_listings')
        .select('id, title, locality, city, category:rental_categories(name)')
        .eq('status', 'active')
        .is('deleted_at', null)
        .or(`title.ilike.%${safeLike}%,locality.ilike.%${safeLike}%,city.ilike.%${safeLike}%`)
        .limit(limit);
      recordDbQuery(performance.now() - t0);
      if (error) return { suggestions: [], source: 'postgres' };

      const rows = (data ?? []) as Array<{
        id: string;
        title: string;
        locality: string | null;
        city: string | null;
        category: { name?: string } | { name?: string }[] | null;
      }>;
      return {
        suggestions: rows.map((r) => ({
          id: r.id,
          title: r.title,
          locality: r.locality,
          city: r.city,
          categoryName: Array.isArray(r.category) ? (r.category[0]?.name ?? 'Space') : (r.category?.name ?? 'Space'),
        })),
        source: 'postgres',
      };
    },
  );

  return { ...value, cacheHit };
}

/**
 * Caches ONLY anonymous public listing details (no viewer-private address or owner moderation metadata).
 */
export async function getPublicListingCached(
  sb: SupabaseClient,
  listingId: string,
): Promise<{ listing: ListingDetail | null; cacheHit: boolean }> {
  const redis = getRedis();
  const listingsVer = await redis.getScopeVersion('listings');
  const key = `rw:listing:v${listingsVer}:${listingId}`;

  const { value, cacheHit } = await redis.getOrSet<ListingDetail | null>(key, 60, async () => {
    const t0 = performance.now();
    const { data, error } = await sb.rpc('get_listing', { p_listing: listingId });
    recordDbQuery(performance.now() - t0);
    if (error || !data) return null;
    const detail = data as ListingDetail;
    // Double-check privacy guard: never cache private address blocks or inactive/owner-only views.
    if (detail.status !== 'active' || detail.private != null || detail.viewer?.is_owner || detail.viewer?.is_staff) {
      return null;
    }
    const { data: area } = await sb
      .from('rental_listings')
      .select('area_size, area_unit')
      .eq('id', listingId)
      .maybeSingle<{ area_size: number | string | null; area_unit: string | null }>();
    return {
      ...detail,
      private: null,
      area_size: area?.area_size != null ? Number(area.area_size) : null,
      area_unit: area?.area_unit ?? null,
    };
  });

  return { listing: value, cacheHit };
}

export async function getSimilarListingsCached(
  sb: SupabaseClient,
  listingId: string,
  limit = 6,
): Promise<{ results: ListingSearchResult[]; cacheHit: boolean }> {
  const redis = getRedis();
  const ver = await redis.getScopeVersion('embeddings');
  const key = `rw:similar:v${ver}:${listingId}:${limit}`;

  const { value, cacheHit } = await redis.getOrSet<ListingSearchResult[]>(key, 120, async () => {
    const t0 = performance.now();
    const { data, error } = await sb.rpc('similar_listings', {
      p_listing: listingId,
      p_limit: Math.min(Math.max(limit, 1), 12),
    });
    recordDbQuery(performance.now() - t0);
    if (error || !Array.isArray(data)) return [];
    return data as ListingSearchResult[];
  });

  return { results: value, cacheHit };
}

export async function getPublicConfigCached(
  sb: SupabaseClient,
): Promise<{ categories: Category[]; settings: Record<string, unknown>; cacheHit: boolean }> {
  const redis = getRedis();
  const ver = await redis.getScopeVersion('config');
  const key = `rw:config:public:v${ver}`;

  const { value, cacheHit } = await redis.getOrSet<{ categories: Category[]; settings: Record<string, unknown> }>(
    key,
    300,
    async () => {
      const t0 = performance.now();
      const [catsRes, settingsRes] = await Promise.all([
        sb.rpc('get_categories_with_counts'),
        sb.from('platform_settings').select('key, value').eq('is_public', true),
      ]);
      recordDbQuery(performance.now() - t0);
      const settings: Record<string, unknown> = {};
      for (const row of (settingsRes.data ?? []) as Array<{ key: string; value: unknown }>) {
        settings[row.key] = row.value;
      }
      return {
        categories: (catsRes.data ?? []) as Category[],
        settings,
      };
    },
  );

  return { ...value, cacheHit };
}
