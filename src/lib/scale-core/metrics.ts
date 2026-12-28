/**
 * Real, measured API and infrastructure telemetry (zero fabricated numbers).
 * When no requests/samples have been observed in a process or backing store,
 * percentile and ratio fields report `null` so callers render "Not Available".
 */

const MAX_SAMPLES = 500;

interface TelemetryStore {
  latenciesMs: number[];
  totalRequests: number;
  errorRequests: number;
  dbQueryLatenciesMs: number[];
  localCacheHits: number;
  localCacheMisses: number;
  localCacheErrors: number;
  rateLimitedBlocked: number;
  rateLimitedAllowed: number;
  startedAt: number;
}

const globalKey = '__rentwala_scale_telemetry__';

function getStore(): TelemetryStore {
  const g = globalThis as Record<string, unknown>;
  if (!g[globalKey]) {
    g[globalKey] = {
      latenciesMs: [],
      totalRequests: 0,
      errorRequests: 0,
      dbQueryLatenciesMs: [],
      localCacheHits: 0,
      localCacheMisses: 0,
      localCacheErrors: 0,
      rateLimitedBlocked: 0,
      rateLimitedAllowed: 0,
      startedAt: Date.now(),
    } satisfies TelemetryStore;
  }
  return g[globalKey] as TelemetryStore;
}

function pushBounded(arr: number[], value: number) {
  if (!Number.isFinite(value) || value < 0) return;
  arr.push(Math.round(value * 100) / 100);
  if (arr.length > MAX_SAMPLES) arr.shift();
}

export function percentile(values: readonly number[], p: number): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Math.round(sorted[idx]! * 100) / 100;
}

export function recordApiRequest(durationMs: number, ok: boolean): void {
  const s = getStore();
  s.totalRequests += 1;
  if (!ok) s.errorRequests += 1;
  pushBounded(s.latenciesMs, durationMs);
}

export function recordDbQuery(durationMs: number): void {
  pushBounded(getStore().dbQueryLatenciesMs, durationMs);
}

export function recordLocalCacheStat(kind: 'hit' | 'miss' | 'error'): void {
  const s = getStore();
  if (kind === 'hit') s.localCacheHits += 1;
  else if (kind === 'miss') s.localCacheMisses += 1;
  else s.localCacheErrors += 1;
}

export function recordLocalRateLimit(allowed: boolean): void {
  const s = getStore();
  if (allowed) s.rateLimitedAllowed += 1;
  else s.rateLimitedBlocked += 1;
}

export interface MeasuredLatencySummary {
  sampleCount: number;
  totalRequests: number;
  errorRequests: number;
  errorRatePercent: number | null;
  p50Ms: number | null;
  p95Ms: number | null;
  p99Ms: number | null;
  dbP50Ms: number | null;
  dbP95Ms: number | null;
  uptimeSeconds: number;
}

export function getMeasuredLatencySummary(): MeasuredLatencySummary {
  const s = getStore();
  return {
    sampleCount: s.latenciesMs.length,
    totalRequests: s.totalRequests,
    errorRequests: s.errorRequests,
    errorRatePercent: s.totalRequests > 0 ? Math.round((s.errorRequests / s.totalRequests) * 10000) / 100 : null,
    p50Ms: percentile(s.latenciesMs, 50),
    p95Ms: percentile(s.latenciesMs, 95),
    p99Ms: percentile(s.latenciesMs, 99),
    dbP50Ms: percentile(s.dbQueryLatenciesMs, 50),
    dbP95Ms: percentile(s.dbQueryLatenciesMs, 95),
    uptimeSeconds: Math.round((Date.now() - s.startedAt) / 1000),
  };
}

export function getLocalCacheCounters() {
  const s = getStore();
  return {
    hits: s.localCacheHits,
    misses: s.localCacheMisses,
    errors: s.localCacheErrors,
    rateLimitAllowed: s.rateLimitedAllowed,
    rateLimitBlocked: s.rateLimitedBlocked,
  };
}
