import { createHash } from 'node:crypto';
import Redis from 'ioredis';
import { getLocalCacheCounters, recordLocalCacheStat, recordLocalRateLimit } from './metrics';

export interface RedisHealthReport {
  configured: boolean;
  provider: 'upstash-rest' | 'ioredis' | 'none';
  connected: boolean;
  latencyMs: number | null;
  memoryUsedBytes: number | null;
  memoryUsedHuman: string | null;
  hits: number | null;
  misses: number | null;
  hitRatioPercent: number | null;
  missRatioPercent: number | null;
  errors: number | null;
  rateLimitAllowed: number | null;
  rateLimitBlocked: number | null;
  lastError: string | null;
}

export interface RateLimitDecision {
  allowed: boolean;
  count: number;
  limit: number;
  retryAfterSeconds: number;
  source: 'redis' | 'fallback';
}

export type CacheScope = 'search' | 'listings' | 'config' | 'embeddings' | 'all';

const STATS_KEY = 'rw:telemetry:redis';
const TIMEOUT_MS = 1400;

interface RedisBackend {
  provider: 'upstash-rest' | 'ioredis';
  get(key: string): Promise<string | null>;
  setEx(key: string, ttlSec: number, value: string): Promise<void>;
  setNxEx(key: string, ttlSec: number, value: string): Promise<boolean>;
  del(...keys: string[]): Promise<number>;
  incr(key: string): Promise<number>;
  incrWindow(key: string, windowSec: number): Promise<{ count: number; ttlSec: number }>;
  hIncrBy(key: string, field: string, amount: number): Promise<void>;
  hGetAll(key: string): Promise<Record<string, string>>;
  ping(): Promise<{ ok: boolean; latencyMs: number; memoryBytes: number | null; memoryHuman: string | null }>;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (err) => {
        clearTimeout(t);
        reject(err);
      },
    );
  });
}

function createUpstashBackend(url: string, token: string): RedisBackend {
  const endpoint = url.replace(/\/$/, '');

  async function cmd<T = unknown>(parts: (string | number)[]): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parts),
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Upstash REST HTTP ${res.status}`);
      const json = (await res.json()) as { result?: T; error?: string };
      if (json.error) throw new Error(json.error);
      return json.result as T;
    } finally {
      clearTimeout(timer);
    }
  }

  async function pipeline(commands: (string | number)[][]): Promise<unknown[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${endpoint}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commands),
        signal: controller.signal,
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`Upstash REST pipeline HTTP ${res.status}`);
      const json = (await res.json()) as Array<{ result?: unknown; error?: string }>;
      return json.map((item) => {
        if (item.error) throw new Error(item.error);
        return item.result;
      });
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    provider: 'upstash-rest',
    async get(key) {
      const r = await cmd<string | null>(['GET', key]);
      return r ?? null;
    },
    async setEx(key, ttlSec, value) {
      await cmd(['SET', key, value, 'EX', Math.max(1, Math.round(ttlSec))]);
    },
    async setNxEx(key, ttlSec, value) {
      const r = await cmd<string | null>(['SET', key, value, 'EX', Math.max(1, Math.round(ttlSec)), 'NX']);
      return r === 'OK';
    },
    async del(...keys) {
      if (!keys.length) return 0;
      return (await cmd<number>(['DEL', ...keys])) ?? 0;
    },
    async incr(key) {
      return (await cmd<number>(['INCR', key])) ?? 1;
    },
    async incrWindow(key, windowSec) {
      const res = await pipeline([
        ['INCR', key],
        ['TTL', key],
      ]);
      const count = Number(res[0] ?? 1);
      let ttl = Number(res[1] ?? -1);
      if (ttl < 0) {
        await cmd(['EXPIRE', key, Math.max(1, Math.round(windowSec))]);
        ttl = windowSec;
      }
      return { count, ttlSec: Math.max(0, ttl) };
    },
    async hIncrBy(key, field, amount) {
      await cmd(['HINCRBY', key, field, amount]);
    },
    async hGetAll(key) {
      const raw = await cmd<string[]>(['HGETALL', key]);
      const out: Record<string, string> = {};
      if (Array.isArray(raw)) {
        for (let i = 0; i < raw.length - 1; i += 2) {
          out[String(raw[i])] = String(raw[i + 1]);
        }
      }
      return out;
    },
    async ping() {
      const start = performance.now();
      const pong = await cmd<string>(['PING']);
      const latencyMs = Math.round((performance.now() - start) * 100) / 100;
      return { ok: pong === 'PONG', latencyMs, memoryBytes: null, memoryHuman: null };
    },
  };
}

let cachedTcpClient: Redis | null = null;
let cachedTcpUrl = '';

function getTcpClient(url: string): Redis {
  if (cachedTcpClient && cachedTcpUrl === url) return cachedTcpClient;
  if (cachedTcpClient) {
    try {
      cachedTcpClient.disconnect();
    } catch {
      /* ignore */
    }
  }
  const client = new Redis(url, {
    maxRetriesPerRequest: 1,
    connectTimeout: TIMEOUT_MS,
    commandTimeout: TIMEOUT_MS,
    enableReadyCheck: true,
    lazyConnect: true,
    retryStrategy: (times) => (times > 2 ? null : Math.min(times * 150, 500)),
  });
  client.on('error', () => {
    /* handled safely on each operation via fallback */
  });
  cachedTcpClient = client;
  cachedTcpUrl = url;
  return client;
}

function parseRedisMemoryInfo(info: string): { memoryBytes: number | null; memoryHuman: string | null } {
  const bytesMatch = info.match(/used_memory:(\d+)/);
  const humanMatch = info.match(/used_memory_human:([^\r\n]+)/);
  return {
    memoryBytes: bytesMatch ? Number(bytesMatch[1]) : null,
    memoryHuman: humanMatch ? humanMatch[1].trim() : null,
  };
}

function createTcpBackend(url: string): RedisBackend {
  const rateLimitLua = `
    local c = redis.call('INCR', KEYS[1])
    if c == 1 then
      redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
      return {c, tonumber(ARGV[1])}
    end
    local ttl = redis.call('TTL', KEYS[1])
    if ttl < 0 then
      redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
      ttl = tonumber(ARGV[1])
    end
    return {c, ttl}
  `;

  async function exec<T>(fn: (client: Redis) => Promise<T>, label: string): Promise<T> {
    const client = getTcpClient(url);
    if (client.status === 'wait') {
      await withTimeout(client.connect(), TIMEOUT_MS, 'redis-connect');
    }
    return await withTimeout(fn(client), TIMEOUT_MS, label);
  }

  return {
    provider: 'ioredis',
    get: (key) => exec((c) => c.get(key), 'redis-get'),
    setEx: async (key, ttlSec, value) => {
      await exec((c) => c.set(key, value, 'EX', Math.max(1, Math.round(ttlSec))), 'redis-setex');
    },
    setNxEx: async (key, ttlSec, value) => {
      const r = await exec((c) => c.set(key, value, 'EX', Math.max(1, Math.round(ttlSec)), 'NX'), 'redis-setnx');
      return r === 'OK';
    },
    del: (...keys) => (keys.length ? exec((c) => c.del(...keys), 'redis-del') : Promise.resolve(0)),
    incr: (key) => exec((c) => c.incr(key), 'redis-incr'),
    incrWindow: async (key, windowSec) => {
      const res = (await exec(
        (c) => c.eval(rateLimitLua, 1, key, String(Math.max(1, Math.round(windowSec)))) as Promise<[number, number]>,
        'redis-ratelimit',
      )) as [number, number];
      return { count: Number(res[0] ?? 1), ttlSec: Math.max(0, Number(res[1] ?? windowSec)) };
    },
    hIncrBy: async (key, field, amount) => {
      await exec((c) => c.hincrby(key, field, amount), 'redis-hincrby');
    },
    hGetAll: (key) => exec((c) => c.hgetall(key), 'redis-hgetall'),
    ping: async () => {
      const start = performance.now();
      const pong = await exec((c) => c.ping(), 'redis-ping');
      const latencyMs = Math.round((performance.now() - start) * 100) / 100;
      let memoryBytes: number | null = null;
      let memoryHuman: string | null = null;
      try {
        const info = await exec((c) => c.info('memory'), 'redis-info-memory');
        const mem = parseRedisMemoryInfo(info);
        memoryBytes = mem.memoryBytes;
        memoryHuman = mem.memoryHuman;
      } catch {
        /* ignore INFO restrictions on managed providers */
      }
      return { ok: pong === 'PONG', latencyMs, memoryBytes, memoryHuman };
    },
  };
}

export function hashKeyPart(input: unknown): string {
  return createHash('sha256').update(JSON.stringify(input)).digest('hex').slice(0, 24);
}

/**
 * Shared Redis cache-aside, versioned invalidation, stampede guard, and atomic rate limiter.
 * Always degrades gracefully to direct PostgreSQL operations when Redis is absent or down.
 */
export class RentWalaRedis {
  private readonly backend: RedisBackend | null;
  private readonly inFlight = new Map<string, Promise<unknown>>();
  private lastError: string | null = null;

  constructor(config?: { redisUrl?: string; upstashUrl?: string; upstashToken?: string }) {
    const upstashUrl = config?.upstashUrl ?? process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = config?.upstashToken ?? process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
    const redisUrl = config?.redisUrl ?? process.env.REDIS_URL?.trim();

    if (upstashUrl && upstashToken) {
      this.backend = createUpstashBackend(upstashUrl, upstashToken);
    } else if (redisUrl) {
      this.backend = createTcpBackend(redisUrl);
    } else {
      this.backend = null;
    }
  }

  get isConfigured(): boolean {
    return this.backend !== null;
  }

  private async safeStat(field: 'hits' | 'misses' | 'errors' | 'rl_allowed' | 'rl_blocked') {
    const mapKind = { hits: 'hit', misses: 'miss', errors: 'error' } as const;
    if (field in mapKind) recordLocalCacheStat(mapKind[field as keyof typeof mapKind]);
    if (!this.backend) return;
    try {
      await this.backend.hIncrBy(STATS_KEY, field, 1);
    } catch {
      /* never fail callers on telemetry updates */
    }
  }

  async getScopeVersion(scope: Exclude<CacheScope, 'all'>): Promise<string> {
    if (!this.backend) return '0';
    try {
      const v = await this.backend.get(`rw:ver:${scope}`);
      return v ?? '0';
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Redis version read failed';
      return '0';
    }
  }

  /**
   * Cache-aside helper with single-flight in-process coalescing + jittered TTL (stampede protection).
   */
  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    loader: () => Promise<T>,
    options?: { skipCache?: boolean; shouldCache?: (value: T) => boolean },
  ): Promise<{ value: T; cacheHit: boolean }> {
    if (options?.skipCache) {
      return { value: await loader(), cacheHit: false };
    }

    if (this.backend) {
      try {
        const raw = await this.backend.get(key);
        if (raw !== null) {
          await this.safeStat('hits');
          return { value: JSON.parse(raw) as T, cacheHit: true };
        }
        await this.safeStat('misses');
      } catch (err) {
        this.lastError = err instanceof Error ? err.message : 'Redis read error';
        await this.safeStat('errors');
      }
    } else {
      recordLocalCacheStat('miss');
    }

    const existing = this.inFlight.get(key) as Promise<T> | undefined;
    if (existing) {
      return { value: await existing, cacheHit: false };
    }

    const promise = (async () => {
      const fresh = await loader();
      const allowStore = options?.shouldCache ? options.shouldCache(fresh) : fresh !== null && fresh !== undefined;
      if (this.backend && allowStore) {
        try {
          // Small jitter (+/-10%) prevents synchronized stampede expiration.
          const jitter = Math.max(1, Math.round(ttlSeconds * (0.9 + Math.random() * 0.2)));
          await this.backend.setEx(key, jitter, JSON.stringify(fresh));
        } catch (err) {
          this.lastError = err instanceof Error ? err.message : 'Redis write error';
          await this.safeStat('errors');
        }
      }
      return fresh;
    })();

    this.inFlight.set(key, promise);
    try {
      const value = await promise;
      return { value, cacheHit: false };
    } finally {
      this.inFlight.delete(key);
    }
  }

  /**
   * Distributed atomic fixed-window rate limiter.
   * Calls caller fallback if Redis is down so protection remains active via PostgreSQL.
   */
  async rateLimit(
    bucketKey: string,
    limit: number,
    windowSeconds: number,
    fallback?: () => Promise<Omit<RateLimitDecision, 'source'>>,
  ): Promise<RateLimitDecision> {
    if (this.backend) {
      try {
        const { count, ttlSec } = await this.backend.incrWindow(`rw:rl:${bucketKey}`, windowSeconds);
        const allowed = count <= limit;
        recordLocalRateLimit(allowed);
        void this.safeStat(allowed ? 'rl_allowed' : 'rl_blocked');
        return {
          allowed,
          count,
          limit,
          retryAfterSeconds: allowed ? 0 : Math.max(1, ttlSec),
          source: 'redis',
        };
      } catch (err) {
        this.lastError = err instanceof Error ? err.message : 'Redis rate-limit error';
        await this.safeStat('errors');
      }
    }

    if (fallback) {
      const res = await fallback();
      recordLocalRateLimit(res.allowed);
      return { ...res, source: 'fallback' };
    }

    recordLocalRateLimit(true);
    return { allowed: true, count: 1, limit, retryAfterSeconds: 0, source: 'fallback' };
  }

  /**
   * Advisory short lock to damp duplicate booking taps or hot-slot stampedes.
   * PostgreSQL transaction + GIST exclusion constraints remain authoritative for booking correctness.
   */
  async acquireBookingAdvisoryLock(listingId: string, token: string, ttlSeconds = 8): Promise<boolean> {
    if (!this.backend) return true;
    try {
      return await this.backend.setNxEx(`rw:coord:booking:${listingId}:${token}`, ttlSeconds, '1');
    } catch {
      return true;
    }
  }

  async invalidateListing(listingId: string): Promise<void> {
    if (!this.backend) return;
    try {
      await Promise.all([
        this.backend.del(`rw:listing:${listingId}`),
        this.backend.del(`rw:similar:${listingId}`),
        this.backend.incr('rw:ver:search'),
      ]);
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Redis listing invalidation failed';
      await this.safeStat('errors');
    }
  }

  async invalidateScope(scope: CacheScope): Promise<void> {
    if (!this.backend) return;
    try {
      if (scope === 'all' || scope === 'search') await this.backend.incr('rw:ver:search');
      if (scope === 'all' || scope === 'listings') await this.backend.incr('rw:ver:listings');
      if (scope === 'all' || scope === 'config') await this.backend.incr('rw:ver:config');
      if (scope === 'all' || scope === 'embeddings') await this.backend.incr('rw:ver:embeddings');
      if (scope === 'config' || scope === 'all') {
        await this.backend.del('rw:config:public', 'rw:categories:counts');
      }
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Redis scope invalidation failed';
      await this.safeStat('errors');
    }
  }

  async getHealth(): Promise<RedisHealthReport> {
    const local = getLocalCacheCounters();
    if (!this.backend) {
      return {
        configured: false,
        provider: 'none',
        connected: false,
        latencyMs: null,
        memoryUsedBytes: null,
        memoryUsedHuman: null,
        hits: null,
        misses: null,
        hitRatioPercent: null,
        missRatioPercent: null,
        errors: null,
        rateLimitAllowed: null,
        rateLimitBlocked: null,
        lastError: 'Redis environment variables (REDIS_URL or UPSTASH_REDIS_REST_URL) are not configured.',
      };
    }

    try {
      const ping = await this.backend.ping();
      const stats = await this.backend.hGetAll(STATS_KEY).catch(() => ({} as Record<string, string>));
      const hits = stats.hits != null ? Number(stats.hits) : local.hits;
      const misses = stats.misses != null ? Number(stats.misses) : local.misses;
      const errors = stats.errors != null ? Number(stats.errors) : local.errors;
      const rlAllowed = stats.rl_allowed != null ? Number(stats.rl_allowed) : local.rateLimitAllowed;
      const rlBlocked = stats.rl_blocked != null ? Number(stats.rl_blocked) : local.rateLimitBlocked;
      const total = hits + misses;

      return {
        configured: true,
        provider: this.backend.provider,
        connected: ping.ok,
        latencyMs: ping.latencyMs,
        memoryUsedBytes: ping.memoryBytes,
        memoryUsedHuman: ping.memoryHuman,
        hits,
        misses,
        hitRatioPercent: total > 0 ? Math.round((hits / total) * 10000) / 100 : null,
        missRatioPercent: total > 0 ? Math.round((misses / total) * 10000) / 100 : null,
        errors,
        rateLimitAllowed: rlAllowed,
        rateLimitBlocked: rlBlocked,
        lastError: this.lastError,
      };
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : 'Redis health ping failed';
      return {
        configured: true,
        provider: this.backend.provider,
        connected: false,
        latencyMs: null,
        memoryUsedBytes: null,
        memoryUsedHuman: null,
        hits: null,
        misses: null,
        hitRatioPercent: null,
        missRatioPercent: null,
        errors: local.errors + 1,
        rateLimitAllowed: null,
        rateLimitBlocked: null,
        lastError: this.lastError,
      };
    }
  }
}

const REDIS_GLOBAL_KEY = '__rentwala_redis_singleton__';

export function getRedis(): RentWalaRedis {
  const g = globalThis as Record<string, unknown>;
  if (!g[REDIS_GLOBAL_KEY]) {
    g[REDIS_GLOBAL_KEY] = new RentWalaRedis();
  }
  return g[REDIS_GLOBAL_KEY] as RentWalaRedis;
}
