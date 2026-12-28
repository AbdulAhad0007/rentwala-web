'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { OptimizedImage } from '@/components/OptimizedImage';

interface SearchResultItem {
  id: string;
  title: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  locality: string | null;
  city: string | null;
  distance_m: number;
  cover_image_path: string | null;
  display_unit: string;
  display_price_paise: number;
  owner_verified: boolean;
  rating_avg: number | null;
  rating_count: number;
  similarity?: number;
}

interface SuggestionItem {
  id: string;
  title: string;
  locality: string | null;
  city: string | null;
  categoryName: string;
}

interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  active_listings?: number;
}

function supabaseListingImageUrl(path: string | null): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  if (!base || !path) return null;
  return `${base}/storage/v1/object/public/listing-images/${path}`;
}

function formatInr(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export function DiscoverySearchClient() {
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [maxPriceRupees, setMaxPriceRupees] = useState('');
  const [mode, setMode] = useState<'auto' | 'keyword' | 'semantic'>('auto');
  const [sort, setSort] = useState<'relevance' | 'price_asc' | 'price_desc' | 'rating'>('relevance');

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [similarFor, setSimilarFor] = useState<{ title: string; items: SearchResultItem[] } | null>(null);

  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [metaInfo, setMetaInfo] = useState<{ source?: string; cacheHit?: boolean; degraded?: boolean; timingMs?: number }>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/discovery/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { categories?: CategoryItem[] } | null) => {
        if (data?.categories) setCategories(data.categories);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const trimmed = q.trim();
    if (trimmed.length < 2) return;
    let active = true;
    const t = setTimeout(() => {
      fetch(`/api/discovery/autocomplete?q=${encodeURIComponent(trimmed)}&limit=5`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { suggestions?: SuggestionItem[] } | null) => {
          if (active) setSuggestions(data?.suggestions ?? []);
        })
        .catch(() => {
          if (active) setSuggestions([]);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [q]);

  async function runSearch(overrideQuery?: string) {
    setLoading(true);
    setError(null);
    setSimilarFor(null);
    setSuggestions([]);
    setHasSearched(true);

    const params = new URLSearchParams();
    const activeQ = (overrideQuery ?? q).trim();
    if (activeQ) params.set('q', activeQ);
    if (city.trim()) params.set('city', city.trim());
    if (categoryId) params.set('categoryIds', categoryId);
    if (maxPriceRupees.trim() && Number(maxPriceRupees) > 0) {
      params.set('maxPricePaise', String(Math.round(Number(maxPriceRupees) * 100)));
    }
    params.set('mode', mode);
    params.set('sort', sort);
    params.set('limit', '24');

    try {
      const res = await fetch(`/api/discovery/search?${params.toString()}`);
      const json = (await res.json()) as {
        ok?: boolean;
        results?: SearchResultItem[];
        source?: string;
        cacheHit?: boolean;
        degraded?: boolean;
        timingMs?: number;
        message?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.message ?? 'Search could not be completed.');
        setResults([]);
      } else {
        setResults(json.results ?? []);
        setMetaInfo({
          source: json.source,
          cacheHit: json.cacheHit,
          degraded: json.degraded,
          timingMs: json.timingMs,
        });
      }
    } catch {
      setError('Unable to reach search API right now.');
    } finally {
      setLoading(false);
    }
  }

  async function loadSimilar(item: SearchResultItem) {
    try {
      const res = await fetch(`/api/discovery/listings/${encodeURIComponent(item.id)}/similar?limit=4`);
      if (!res.ok) return;
      const json = (await res.json()) as { results?: SearchResultItem[] };
      setSimilarFor({ title: item.title, items: json.results ?? [] });
    } catch {
      /* non-fatal */
    }
  }

  return (
    <section aria-label="Live space search" className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-sm md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-fg">Search Available Spaces</h2>
        <span className="text-xs font-medium text-fg-subtle">
          Try natural language like &ldquo;small garage for my car&rdquo; or filter by city &amp; price
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch();
        }}
        className="mt-4 grid gap-3 md:grid-cols-12"
      >
        <div className="relative md:col-span-5">
          <input
            type="search"
            value={q}
            onChange={(e) => {
              const next = e.target.value;
              setQ(next);
              if (next.trim().length < 2) setSuggestions([]);
            }}
            placeholder="Keyword, space name, or natural query..."
            aria-label="Search rental spaces"
            className="h-11 w-full rounded-xl border border-line-strong bg-bg px-3.5 text-sm text-fg outline-none focus:border-primary"
          />
          {suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-12 z-20 rounded-xl border border-line bg-surface p-1.5 shadow-lg">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setQ(s.title);
                      void runSearch(s.title);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-surface-muted"
                  >
                    <span className="font-semibold text-fg">{s.title}</span>
                    <span className="text-fg-subtle">{[s.locality, s.city, s.categoryName].filter(Boolean).join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (e.g. Delhi)"
          aria-label="City"
          className="h-11 rounded-xl border border-line-strong bg-bg px-3 text-sm text-fg outline-none focus:border-primary md:col-span-2"
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Category"
          className="h-11 rounded-xl border border-line-strong bg-bg px-3 text-sm text-fg outline-none focus:border-primary md:col-span-2"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          value={maxPriceRupees}
          onChange={(e) => setMaxPriceRupees(e.target.value)}
          placeholder="Max ₹"
          aria-label="Max price in rupees"
          className="h-11 rounded-xl border border-line-strong bg-bg px-3 text-sm text-fg outline-none focus:border-primary md:col-span-1"
        />

        <button
          type="submit"
          disabled={loading}
          className="h-11 rounded-xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary-pressed disabled:opacity-60 md:col-span-2"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-fg-subtle">Mode:</span>
          {(['auto', 'keyword', 'semantic'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-full border px-3 py-1 font-semibold capitalize transition ${
                mode === m ? 'border-primary bg-primary-soft text-primary' : 'border-line text-fg-muted hover:border-line-strong'
              }`}
            >
              {m === 'semantic' ? 'Smart Semantic' : m}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="rw-sort" className="font-semibold text-fg-subtle">
            Sort:
          </label>
          <select
            id="rw-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="rounded-lg border border-line bg-bg px-2.5 py-1 text-xs text-fg"
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-600">{error}</p>}

      {hasSearched && !loading && !error && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fg-subtle">
            <span>
              {results.length} matching {results.length === 1 ? 'space' : 'spaces'}
            </span>
            <span>
              Engine: <strong className="text-fg">{metaInfo.source ?? 'postgres'}</strong>
              {metaInfo.cacheHit ? ' · Redis Cache Hit' : ''}
              {typeof metaInfo.timingMs === 'number' ? ` · ${metaInfo.timingMs} ms` : ''}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl border border-line bg-bg p-6 text-center text-sm text-fg-muted">
              No active spaces matched your filters yet. Try clearing the city or price cap, or explore our categories below.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((item) => {
                const imgUrl = supabaseListingImageUrl(item.cover_image_path);
                return (
                  <article key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-bg">
                    <div className="relative aspect-[16/10] w-full bg-surface-muted">
                      {imgUrl ? (
                        <OptimizedImage
                          src={imgUrl}
                          alt={item.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                          telemetryBucket="listing-images"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs font-semibold text-fg-subtle">
                          No preview image
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
                          <span>{item.category_name}</span>
                          {item.owner_verified && <span className="text-emerald-600">Verified</span>}
                        </div>
                        <h3 className="mt-1 font-display text-base font-semibold text-fg line-clamp-1">{item.title}</h3>
                        <p className="mt-0.5 text-xs text-fg-subtle">
                          {[item.locality, item.city].filter(Boolean).join(', ') || 'Location verified in app'}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                        <span className="font-display text-sm font-bold text-fg">
                          {formatInr(item.display_price_paise)}{' '}
                          <span className="text-xs font-normal text-fg-subtle">/ {item.display_unit}</span>
                        </span>
                        <div className="flex items-center gap-3 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() => void loadSimilar(item)}
                            className="text-fg-muted hover:text-primary"
                          >
                            Similar
                          </button>
                          <Link href="/download" className="text-primary hover:underline">
                            Open in App →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {similarFor && (
            <div className="mt-6 rounded-2xl border border-primary/30 bg-primary-soft/20 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-fg">
                  Similar spaces to &ldquo;{similarFor.title}&rdquo;
                </h3>
                <button
                  type="button"
                  onClick={() => setSimilarFor(null)}
                  className="text-xs font-bold text-fg-muted hover:text-fg"
                >
                  Close
                </button>
              </div>
              {similarFor.items.length === 0 ? (
                <p className="mt-2 text-xs text-fg-muted">No similar public spaces found nearby right now.</p>
              ) : (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {similarFor.items.map((sim) => (
                    <div key={sim.id} className="rounded-xl border border-line bg-surface p-3 text-xs">
                      <p className="font-bold text-primary">{sim.category_name}</p>
                      <p className="mt-1 font-semibold text-fg line-clamp-1">{sim.title}</p>
                      <p className="mt-0.5 text-fg-subtle">{[sim.locality, sim.city].filter(Boolean).join(', ')}</p>
                      <p className="mt-2 font-bold text-fg">
                        {formatInr(sim.display_price_paise)} / {sim.display_unit}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
