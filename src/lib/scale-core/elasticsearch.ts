import type { ListingSearchResult } from './shared-types';

export interface EsListingDoc {
  id: string;
  title: string;
  description: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  locality: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  location: { lat: number; lon: number };
  is_exact_location: boolean;
  amenities: string[];
  price_hour_paise: number | null;
  price_day_paise: number | null;
  price_week_paise: number | null;
  price_month_paise: number | null;
  display_unit: 'hour' | 'day' | 'week' | 'month';
  display_price_paise: number;
  min_duration_minutes: number;
  max_duration_minutes: number | null;
  available_from: string | null;
  available_until: string | null;
  cover_image_path: string | null;
  owner_verified: boolean;
  rating_avg: number | null;
  rating_count: number;
  status: string;
  updated_at: string;
}

export interface EsSearchQuery {
  query?: string;
  city?: string;
  locality?: string;
  lat?: number;
  lng?: number;
  radiusM?: number;
  categoryIds?: string[];
  minPricePaise?: number;
  maxPricePaise?: number;
  onlyAvailableNow?: boolean;
  sort?: 'relevance' | 'distance' | 'price_asc' | 'price_desc' | 'rating';
  limit?: number;
  offset?: number;
}

export interface EsHealthReport {
  configured: boolean;
  connected: boolean;
  clusterStatus: 'green' | 'yellow' | 'red' | null;
  indexAlias: string;
  indexedCount: number | null;
  latencyMs: number | null;
  lastError: string | null;
}

export interface EsSuggestion {
  id: string;
  title: string;
  locality: string | null;
  city: string | null;
  categoryName: string;
}

const ES_TIMEOUT_MS = 2500;

export const LISTING_INDEX_MAPPING = {
  settings: {
    number_of_shards: 1,
    number_of_replicas: 0,
    analysis: {
      filter: {
        edge_ngram_filter: {
          type: 'edge_ngram',
          min_gram: 2,
          max_gram: 18,
        },
      },
      analyzer: {
        autocomplete_index: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase', 'asciifolding', 'edge_ngram_filter'],
        },
        autocomplete_search: {
          type: 'custom',
          tokenizer: 'standard',
          filter: ['lowercase', 'asciifolding'],
        },
      },
    },
  },
  mappings: {
    dynamic: 'strict',
    properties: {
      id: { type: 'keyword' },
      title: {
        type: 'text',
        analyzer: 'standard',
        fields: {
          keyword: { type: 'keyword' },
          autocomplete: {
            type: 'text',
            analyzer: 'autocomplete_index',
            search_analyzer: 'autocomplete_search',
          },
        },
      },
      description: { type: 'text' },
      category_id: { type: 'keyword' },
      category_slug: { type: 'keyword' },
      category_name: {
        type: 'text',
        fields: { keyword: { type: 'keyword' } },
      },
      locality: {
        type: 'text',
        fields: {
          keyword: { type: 'keyword' },
          autocomplete: {
            type: 'text',
            analyzer: 'autocomplete_index',
            search_analyzer: 'autocomplete_search',
          },
        },
      },
      city: {
        type: 'text',
        fields: { keyword: { type: 'keyword' } },
      },
      state: {
        type: 'text',
        fields: { keyword: { type: 'keyword' } },
      },
      postal_code: { type: 'keyword' },
      location: { type: 'geo_point' },
      is_exact_location: { type: 'boolean' },
      amenities: { type: 'keyword' },
      price_hour_paise: { type: 'long' },
      price_day_paise: { type: 'long' },
      price_week_paise: { type: 'long' },
      price_month_paise: { type: 'long' },
      display_unit: { type: 'keyword' },
      display_price_paise: { type: 'long' },
      min_duration_minutes: { type: 'integer' },
      max_duration_minutes: { type: 'integer' },
      available_from: { type: 'date' },
      available_until: { type: 'date' },
      cover_image_path: { type: 'keyword', index: false },
      owner_verified: { type: 'boolean' },
      rating_avg: { type: 'float' },
      rating_count: { type: 'integer' },
      status: { type: 'keyword' },
      updated_at: { type: 'date' },
    },
  },
} as const;

export function buildElasticsearchSearchBody(input: EsSearchQuery): Record<string, unknown> {
  const must: Record<string, unknown>[] = [];
  const filter: Record<string, unknown>[] = [
    { term: { status: 'active' } },
    {
      bool: {
        should: [
          { bool: { must_not: [{ exists: { field: 'available_until' } }] } },
          { range: { available_until: { gt: 'now' } } },
        ],
        minimum_should_match: 1,
      },
    },
  ];

  const q = input.query?.trim();
  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ['title^4', 'title.autocomplete^2', 'locality^3', 'city^2.5', 'category_name^2', 'amenities^1.5', 'description'],
        type: 'best_fields',
        fuzziness: 'AUTO',
        prefix_length: 1,
      },
    });
  }

  if (input.city?.trim()) {
    filter.push({
      match: { city: { query: input.city.trim(), fuzziness: 'AUTO' } },
    });
  }
  if (input.locality?.trim()) {
    filter.push({
      match: { locality: { query: input.locality.trim(), fuzziness: 'AUTO' } },
    });
  }
  if (input.categoryIds?.length) {
    filter.push({ terms: { category_id: input.categoryIds } });
  }
  if (input.minPricePaise != null || input.maxPricePaise != null) {
    const range: Record<string, number> = {};
    if (input.minPricePaise != null) range.gte = input.minPricePaise;
    if (input.maxPricePaise != null) range.lte = input.maxPricePaise;
    filter.push({ range: { display_price_paise: range } });
  }
  if (input.onlyAvailableNow) {
    filter.push({
      bool: {
        should: [
          { bool: { must_not: [{ exists: { field: 'available_from' } }] } },
          { range: { available_from: { lte: 'now' } } },
        ],
        minimum_should_match: 1,
      },
    });
  }

  const hasGeo = input.lat != null && input.lng != null;
  if (hasGeo) {
    const radiusKm = Math.max(0.1, Math.min((input.radiusM ?? 10000) / 1000, 100));
    filter.push({
      geo_distance: {
        distance: `${radiusKm}km`,
        location: { lat: input.lat, lon: input.lng },
      },
    });
  }

  const sortMode = input.sort ?? (q ? 'relevance' : hasGeo ? 'distance' : 'rating');
  const sort: unknown[] = [];
  if (sortMode === 'price_asc') {
    sort.push({ display_price_paise: 'asc' });
  } else if (sortMode === 'price_desc') {
    sort.push({ display_price_paise: 'desc' });
  } else if (sortMode === 'rating') {
    sort.push({ rating_avg: { order: 'desc', missing: '_last' } }, { rating_count: 'desc' });
  } else if (sortMode === 'distance' && hasGeo) {
    sort.push({
      _geo_distance: {
        location: { lat: input.lat, lon: input.lng },
        order: 'asc',
        unit: 'm',
      },
    });
  } else {
    sort.push('_score');
    if (hasGeo) {
      sort.push({
        _geo_distance: {
          location: { lat: input.lat, lon: input.lng },
          order: 'asc',
          unit: 'm',
        },
      });
    }
  }

  const size = Math.min(Math.max(input.limit ?? 50, 1), 200);
  const from = Math.max(input.offset ?? 0, 0);

  return {
    from,
    size,
    track_total_hits: false,
    query: {
      bool: {
        must: must.length ? must : [{ match_all: {} }],
        filter,
      },
    },
    ...(hasGeo
      ? {
          script_fields: {
            distance_m: {
              script: {
                source: "doc['location'].size() == 0 ? 0 : doc['location'].arcDistance(params.lat, params.lon)",
                params: { lat: input.lat, lon: input.lng },
              },
            },
          },
          _source: true,
        }
      : {}),
    sort,
  };
}

/**
 * Server-only Elasticsearch discovery client using official REST API with timeouts and
 * graceful fallback handling. Credentials must never enter client bundles.
 */
export class ElasticsearchService {
  private readonly baseUrl: string | null;
  private readonly indexAlias: string;
  private readonly indexName: string;
  private readonly authHeader: string | null;
  private lastError: string | null = null;

  constructor(config?: {
    url?: string;
    apiKey?: string;
    username?: string;
    password?: string;
    indexAlias?: string;
    indexName?: string;
  }) {
    const rawUrl = config?.url ?? process.env.ELASTICSEARCH_URL?.trim();
    this.baseUrl = rawUrl ? rawUrl.replace(/\/$/, '') : null;
    this.indexAlias = config?.indexAlias ?? process.env.ELASTICSEARCH_INDEX_ALIAS?.trim() ?? 'rentwala_listings';
    this.indexName = config?.indexName ?? process.env.ELASTICSEARCH_INDEX?.trim() ?? 'rentwala_listings_v1';

    const apiKey = config?.apiKey ?? process.env.ELASTICSEARCH_API_KEY?.trim();
    const user = config?.username ?? process.env.ELASTICSEARCH_USERNAME?.trim();
    const pass = config?.password ?? process.env.ELASTICSEARCH_PASSWORD?.trim();

    if (apiKey) {
      this.authHeader = `ApiKey ${apiKey}`;
    } else if (user && pass) {
      this.authHeader = `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`;
    } else {
      this.authHeader = null;
    }
  }

  get isConfigured(): boolean {
    return this.baseUrl !== null;
  }

  private async request<T>(path: string, init?: RequestInit & { rawBody?: string; timeoutMs?: number }): Promise<T> {
    if (!this.baseUrl) throw new Error('ELASTICSEARCH_URL is not configured.');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), init?.timeoutMs ?? ES_TIMEOUT_MS);
    try {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(init?.rawBody ? { 'Content-Type': 'application/x-ndjson' } : { 'Content-Type': 'application/json' }),
      };
      if (this.authHeader) headers.Authorization = this.authHeader;

      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) },
        body: init?.rawBody ?? init?.body,
        signal: controller.signal,
        cache: 'no-store',
      });
      const text = await res.text();
      if (!res.ok) {
        throw new Error(`Elasticsearch HTTP ${res.status}: ${text.slice(0, 240)}`);
      }
      return (text ? JSON.parse(text) : {}) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  async ensureIndex(): Promise<{ created: boolean; index: string; alias: string }> {
    if (!this.baseUrl) return { created: false, index: this.indexName, alias: this.indexAlias };
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), ES_TIMEOUT_MS);
      const res = await fetch(`${this.baseUrl}/${this.indexAlias}`, {
        method: 'HEAD',
        headers: this.authHeader ? { Authorization: this.authHeader } : undefined,
        signal: controller.signal,
      }).finally(() => clearTimeout(timer));

      if (res.ok) {
        return { created: false, index: this.indexName, alias: this.indexAlias };
      }
    } catch {
      /* proceed to create check */
    }

    try {
      await this.request(`/${this.indexName}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...LISTING_INDEX_MAPPING,
          aliases: { [this.indexAlias]: {} },
        }),
      });
      return { created: true, index: this.indexName, alias: this.indexAlias };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to ensure Elasticsearch index';
      if (msg.includes('resource_already_exists_exception')) {
        await this.request('/_aliases', {
          method: 'POST',
          body: JSON.stringify({ actions: [{ add: { index: this.indexName, alias: this.indexAlias } }] }),
        });
        return { created: false, index: this.indexName, alias: this.indexAlias };
      }
      this.lastError = msg;
      throw err;
    }
  }

  async searchListings(input: EsSearchQuery): Promise<{ rows: ListingSearchResult[]; total: number; tookMs: number }> {
    const body = buildElasticsearchSearchBody(input);
    const res = await this.request<{
      took?: number;
      hits?: {
        hits?: Array<{
          _source: EsListingDoc;
          fields?: { distance_m?: number[] };
        }>;
      };
    }>(`/${this.indexAlias}/_search`, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    const hits = res.hits?.hits ?? [];
    const nowMs = Date.now();
    const rows: ListingSearchResult[] = hits.map((hit) => {
      const d = hit._source;
      const distM = hit.fields?.distance_m?.[0] ?? 0;
      const untilMs = d.available_until ? Date.parse(d.available_until) : NaN;
      return {
        id: d.id,
        title: d.title,
        category_id: d.category_id,
        category_slug: d.category_slug,
        category_name: d.category_name,
        lat: d.location.lat,
        lng: d.location.lon,
        is_exact_location: d.is_exact_location,
        locality: d.locality,
        city: d.city,
        distance_m: Number.isFinite(distM) ? distM : 0,
        cover_image_path: d.cover_image_path,
        display_unit: d.display_unit,
        display_price_paise: d.display_price_paise,
        quote_total_paise: null,
        available_until: d.available_until,
        seconds_until_expiry: Number.isFinite(untilMs) ? Math.max(0, Math.floor((untilMs - nowMs) / 1000)) : null,
        owner_verified: d.owner_verified,
        rating_avg: d.rating_avg,
        rating_count: d.rating_count,
        server_time: new Date(nowMs).toISOString(),
      };
    });

    return { rows, total: rows.length, tookMs: res.took ?? 0 };
  }

  async autocomplete(prefix: string, limit = 8): Promise<EsSuggestion[]> {
    const q = prefix.trim();
    if (!q || !this.baseUrl) return [];

    const body = {
      size: Math.min(Math.max(limit, 1), 15),
      _source: ['id', 'title', 'locality', 'city', 'category_name'],
      query: {
        bool: {
          filter: [
            { term: { status: 'active' } },
            {
              bool: {
                should: [
                  { bool: { must_not: [{ exists: { field: 'available_until' } }] } },
                  { range: { available_until: { gt: 'now' } } },
                ],
                minimum_should_match: 1,
              },
            },
          ],
          must: [
            {
              multi_match: {
                query: q,
                fields: ['title.autocomplete^3', 'locality.autocomplete^2', 'city^2', 'title', 'category_name'],
                fuzziness: 'AUTO',
              },
            },
          ],
        },
      },
    };

    const res = await this.request<{
      hits?: { hits?: Array<{ _source: { id: string; title: string; locality: string | null; city: string | null; category_name: string } }> };
    }>(`/${this.indexAlias}/_search`, {
      method: 'POST',
      body: JSON.stringify(body),
      timeoutMs: 1200,
    });

    return (res.hits?.hits ?? []).map((h) => ({
      id: h._source.id,
      title: h._source.title,
      locality: h._source.locality,
      city: h._source.city,
      categoryName: h._source.category_name,
    }));
  }

  async bulkSync(
    items: Array<{ op: 'upsert'; doc: EsListingDoc } | { op: 'delete'; id: string }>,
  ): Promise<{ succeeded: number; failed: Array<{ id: string; error: string }> }> {
    if (!items.length) return { succeeded: 0, failed: [] };
    await this.ensureIndex();

    const lines: string[] = [];
    for (const item of items) {
      if (item.op === 'upsert') {
        lines.push(JSON.stringify({ index: { _index: this.indexAlias, _id: item.doc.id } }));
        lines.push(JSON.stringify(item.doc));
      } else {
        lines.push(JSON.stringify({ delete: { _index: this.indexAlias, _id: item.id } }));
      }
    }
    const ndjson = `${lines.join('\n')}\n`;

    const res = await this.request<{
      errors?: boolean;
      items?: Array<Record<string, { _id?: string; status?: number; result?: string; error?: { reason?: string } }>>;
    }>('/_bulk?refresh=wait_for', {
      method: 'POST',
      rawBody: ndjson,
      timeoutMs: 5000,
    });

    const failed: Array<{ id: string; error: string }> = [];
    let succeeded = 0;
    for (const row of res.items ?? []) {
      const entry = row.index ?? row.delete;
      if (!entry) continue;
      // 404 on delete means document was already absent from index — safe idempotent success.
      const ok = (entry.status ?? 500) < 300 || (row.delete && entry.status === 404);
      if (ok) {
        succeeded += 1;
      } else {
        failed.push({
          id: entry._id ?? 'unknown',
          error: entry.error?.reason ?? `HTTP ${entry.status ?? 500}`,
        });
      }
    }
    return { succeeded, failed };
  }

  async getHealth(): Promise<EsHealthReport> {
    if (!this.baseUrl) {
      return {
        configured: false,
        connected: false,
        clusterStatus: null,
        indexAlias: this.indexAlias,
        indexedCount: null,
        latencyMs: null,
        lastError: 'ELASTICSEARCH_URL is not configured.',
      };
    }

    const start = performance.now();
    try {
      const health = await this.request<{ status?: 'green' | 'yellow' | 'red' }>(
        `/_cluster/health/${encodeURIComponent(this.indexAlias)}?wait_for_status=yellow&timeout=1s`,
        { timeoutMs: 2000 },
      ).catch(async () =>
        // If index does not exist yet, still probe cluster health cleanly.
        await this.request<{ status?: 'green' | 'yellow' | 'red' }>('/_cluster/health', { timeoutMs: 2000 }),
      );

      let indexedCount: number | null = null;
      try {
        const countRes = await this.request<{ count?: number }>(`/${this.indexAlias}/_count`, {
          method: 'POST',
          body: JSON.stringify({ query: { term: { status: 'active' } } }),
          timeoutMs: 1500,
        });
        indexedCount = typeof countRes.count === 'number' ? countRes.count : null;
      } catch {
        indexedCount = null;
      }

      return {
        configured: true,
        connected: true,
        clusterStatus: health.status ?? null,
        indexAlias: this.indexAlias,
        indexedCount,
        latencyMs: Math.round((performance.now() - start) * 100) / 100,
        lastError: null,
      };
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Elasticsearch unreachable';
      return {
        configured: true,
        connected: false,
        clusterStatus: null,
        indexAlias: this.indexAlias,
        indexedCount: null,
        latencyMs: null,
        lastError: this.lastError,
      };
    }
  }
}

const ES_GLOBAL_KEY = '__rentwala_es_singleton__';

export function getElasticsearch(): ElasticsearchService {
  const g = globalThis as Record<string, unknown>;
  if (!g[ES_GLOBAL_KEY]) {
    g[ES_GLOBAL_KEY] = new ElasticsearchService();
  }
  return g[ES_GLOBAL_KEY] as ElasticsearchService;
}
