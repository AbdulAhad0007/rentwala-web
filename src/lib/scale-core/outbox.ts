import type { SupabaseClient } from '@supabase/supabase-js';
import { getElasticsearch, type EsListingDoc } from './elasticsearch';
import { buildListingEmbeddingInput, formatPgVectorLiteral, getEmbeddingService } from './embeddings';
import { getRedis } from './redis';

export interface OutboxRow {
  id: number;
  entity_type: 'listing' | 'category' | 'booking' | 'availability';
  entity_id: string;
  operation: 'upsert' | 'delete' | 'invalidate';
  sync_target: 'elasticsearch' | 'embedding' | 'both' | 'cache';
  idempotency_key: string;
  payload: Record<string, unknown>;
  status: 'pending' | 'processing' | 'done' | 'failed' | 'dead_letter';
  attempts: number;
  max_attempts: number;
}

export interface OutboxBatchReport {
  picked: number;
  processed: number;
  esUpserts: number;
  esDeletes: number;
  embeddingsUpdated: number;
  cacheInvalidations: number;
  failed: number;
  errors: Array<{ id: number; error: string }>;
}

function nextRetryIso(attempts: number): string {
  const backoffSec = Math.min(3600, Math.pow(2, Math.min(attempts, 10)) * 5);
  return new Date(Date.now() + backoffSec * 1000).toISOString();
}

function pickDisplayRate(row: {
  price_hour_paise: number | null;
  price_day_paise: number | null;
  price_week_paise: number | null;
  price_month_paise: number | null;
}): { unit: 'hour' | 'day' | 'week' | 'month'; price: number } {
  if (row.price_hour_paise != null) return { unit: 'hour', price: row.price_hour_paise };
  if (row.price_day_paise != null) return { unit: 'day', price: row.price_day_paise };
  if (row.price_week_paise != null) return { unit: 'week', price: row.price_week_paise };
  return { unit: 'month', price: row.price_month_paise ?? 0 };
}

async function fetchListingProjection(
  sb: SupabaseClient,
  listingId: string,
): Promise<{
  isPublic: boolean;
  esDoc: EsListingDoc | null;
  embeddingInput: { text: string; contentHash: string } | null;
}> {
  const { data: detail } = await sb.rpc('get_listing', { p_listing: listingId });
  const { data: rawRow } = await sb
    .from('rental_listings')
    .select(
      'id, title, description, status, deleted_at, locality, city, state, postal_code, show_exact_location, price_hour_paise, price_day_paise, price_week_paise, price_month_paise, min_duration_minutes, max_duration_minutes, available_from, available_until, amenities, rules, rating_avg, rating_count, updated_at, owner_id',
    )
    .eq('id', listingId)
    .maybeSingle<{
      id: string;
      title: string;
      description: string;
      status: string;
      deleted_at: string | null;
      locality: string | null;
      city: string | null;
      state: string | null;
      postal_code: string | null;
      show_exact_location: boolean;
      price_hour_paise: number | null;
      price_day_paise: number | null;
      price_week_paise: number | null;
      price_month_paise: number | null;
      min_duration_minutes: number;
      max_duration_minutes: number | null;
      available_from: string | null;
      available_until: string | null;
      amenities: string[] | null;
      rules: string | null;
      rating_avg: number | string | null;
      rating_count: number;
      updated_at: string;
      owner_id: string;
    }>();

  if (!rawRow || rawRow.status !== 'active' || rawRow.deleted_at !== null || !detail) {
    return { isPublic: false, esDoc: null, embeddingInput: null };
  }

  const d = detail as {
    category: { id: string; slug: string; name: string };
    location: { lat: number; lng: number } | null;
    images: Array<{ path: string }>;
    owner?: { is_verified_owner?: boolean };
  };
  if (!d.location) {
    return { isPublic: false, esDoc: null, embeddingInput: null };
  }

  const dp = pickDisplayRate(rawRow);
  const esDoc: EsListingDoc = {
    id: rawRow.id,
    title: rawRow.title,
    description: rawRow.description,
    category_id: d.category.id,
    category_slug: d.category.slug,
    category_name: d.category.name,
    locality: rawRow.locality,
    city: rawRow.city,
    state: rawRow.state,
    postal_code: rawRow.postal_code,
    location: { lat: d.location.lat, lon: d.location.lng },
    is_exact_location: rawRow.show_exact_location,
    amenities: rawRow.amenities ?? [],
    price_hour_paise: rawRow.price_hour_paise,
    price_day_paise: rawRow.price_day_paise,
    price_week_paise: rawRow.price_week_paise,
    price_month_paise: rawRow.price_month_paise,
    display_unit: dp.unit,
    display_price_paise: dp.price,
    min_duration_minutes: rawRow.min_duration_minutes,
    max_duration_minutes: rawRow.max_duration_minutes,
    available_from: rawRow.available_from,
    available_until: rawRow.available_until,
    cover_image_path: d.images?.[0]?.path ?? null,
    owner_verified: Boolean(d.owner?.is_verified_owner),
    rating_avg: rawRow.rating_avg != null ? Number(rawRow.rating_avg) : null,
    rating_count: rawRow.rating_count ?? 0,
    status: rawRow.status,
    updated_at: rawRow.updated_at,
  };

  const embeddingInput = buildListingEmbeddingInput({
    title: rawRow.title,
    description: rawRow.description,
    categoryName: d.category.name,
    locality: rawRow.locality,
    city: rawRow.city,
    state: rawRow.state,
    amenities: rawRow.amenities ?? [],
    rules: rawRow.rules,
    displayPriceLabel: `${Math.round(dp.price / 100)} INR per ${dp.unit}`,
  });

  return { isPublic: true, esDoc, embeddingInput };
}

/**
 * Processes pending outbox items: invalidates Redis keys, syncs Elasticsearch via _bulk,
 * and generates pgvector embeddings asynchronously for changed active listings.
 */
export async function processSearchSyncOutboxBatch(
  adminSb: SupabaseClient,
  options?: { batchSize?: number; workerId?: string },
): Promise<OutboxBatchReport> {
  const batchSize = options?.batchSize ?? 25;
  const workerId = options?.workerId ?? 'worker-1';
  const redis = getRedis();
  const es = getElasticsearch();
  const embeddings = getEmbeddingService();

  const report: OutboxBatchReport = {
    picked: 0,
    processed: 0,
    esUpserts: 0,
    esDeletes: 0,
    embeddingsUpdated: 0,
    cacheInvalidations: 0,
    failed: 0,
    errors: [],
  };

  const { data: rowsData, error: dequeueErr } = await adminSb.rpc('dequeue_search_sync_batch', {
    p_limit: batchSize,
    p_worker_id: workerId,
  });
  if (dequeueErr || !Array.isArray(rowsData) || rowsData.length === 0) {
    return report;
  }

  const rows = rowsData as OutboxRow[];
  report.picked = rows.length;

  const esOps: Array<
    | { outboxId: number; op: 'upsert'; doc: EsListingDoc }
    | { outboxId: number; op: 'delete'; id: string }
  > = [];
  const esHandledIds = new Set<number>();

  let lastEsSyncAt: string | null = null;
  let lastEmbeddingSyncAt: string | null = null;

  for (const job of rows) {
    try {
      // Cache invalidation always happens first for both booking & listing events.
      if (job.entity_type === 'listing' || job.entity_type === 'booking') {
        await redis.invalidateListing(job.entity_id);
        report.cacheInvalidations += 1;
      } else if (job.entity_type === 'category') {
        await redis.invalidateScope('config');
        report.cacheInvalidations += 1;
      }

      if (job.sync_target === 'cache') {
        await adminSb
          .from('search_sync_outbox')
          .update({ status: 'done', processed_at: new Date().toISOString(), last_error: null })
          .eq('id', job.id);
        report.processed += 1;
        continue;
      }

      const proj = await fetchListingProjection(adminSb, job.entity_id);
      const wantsEs = job.sync_target === 'elasticsearch' || job.sync_target === 'both';
      const wantsEmb = job.sync_target === 'embedding' || job.sync_target === 'both';

      if (wantsEs) {
        if (!es.isConfigured) {
          throw new Error('Elasticsearch not configured (ELASTICSEARCH_URL missing).');
        }
        if (job.operation === 'delete' || !proj.isPublic || !proj.esDoc) {
          esOps.push({ outboxId: job.id, op: 'delete', id: job.entity_id });
        } else {
          esOps.push({ outboxId: job.id, op: 'upsert', doc: proj.esDoc });
        }
        esHandledIds.add(job.id);
      }

      if (wantsEmb) {
        if (!proj.isPublic || !proj.embeddingInput) {
          await adminSb
            .from('listing_embeddings')
            .update({ is_active: false, status: 'disabled', error_message: null })
            .eq('listing_id', job.entity_id);
        } else {
          const { data: existingEmb } = await adminSb
            .from('listing_embeddings')
            .select('content_hash, status')
            .eq('listing_id', job.entity_id)
            .maybeSingle<{ content_hash: string; status: string }>();

          const alreadyReady =
            existingEmb?.content_hash === proj.embeddingInput.contentHash && existingEmb?.status === 'ready';

          if (!alreadyReady) {
            if (!embeddings.isConfigured()) {
              await adminSb.from('listing_embeddings').upsert({
                listing_id: job.entity_id,
                content_hash: proj.embeddingInput.contentHash,
                embedding_model: 'unconfigured',
                is_active: false,
                status: 'failed',
                error_message: 'Embedding API key (OPENAI_API_KEY or GEMINI_API_KEY) is not configured.',
                attempt_count: job.attempts + 1,
              });
              throw new Error('Embedding provider API key not configured.');
            }

            const generated = await embeddings.generateEmbedding(proj.embeddingInput.text);
            if (!generated) {
              throw new Error('Embedding generation returned empty result.');
            }

            const { error: upsertEmbErr } = await adminSb.from('listing_embeddings').upsert({
              listing_id: job.entity_id,
              embedding: formatPgVectorLiteral(generated.vector),
              content_hash: proj.embeddingInput.contentHash,
              embedding_model: generated.model,
              is_active: true,
              status: 'ready',
              error_message: null,
              attempt_count: job.attempts + 1,
              last_indexed_at: new Date().toISOString(),
            });
            if (upsertEmbErr) throw new Error(upsertEmbErr.message);

            await redis.invalidateScope('embeddings');
            report.embeddingsUpdated += 1;
            lastEmbeddingSyncAt = new Date().toISOString();
          }
        }
      }

      if (!esHandledIds.has(job.id)) {
        await adminSb
          .from('search_sync_outbox')
          .update({ status: 'done', processed_at: new Date().toISOString(), last_error: null })
          .eq('id', job.id);
        report.processed += 1;
      }
    } catch (err) {
      const msg = (err instanceof Error ? err.message : 'Sync job failed').slice(0, 900);
      const nextAttempts = job.attempts + 1;
      const dead = nextAttempts >= job.max_attempts;
      await adminSb
        .from('search_sync_outbox')
        .update({
          status: dead ? 'dead_letter' : 'failed',
          attempts: nextAttempts,
          next_retry_at: nextRetryIso(nextAttempts),
          last_error: msg,
        })
        .eq('id', job.id);
      report.failed += 1;
      report.errors.push({ id: job.id, error: msg });
    }
  }

  // Execute buffered Elasticsearch bulk operations in one HTTP round-trip.
  if (esOps.length > 0) {
    try {
      const bulkRes = await es.bulkSync(
        esOps.map((o) => (o.op === 'upsert' ? { op: 'upsert', doc: o.doc } : { op: 'delete', id: o.id })),
      );
      const failedById = new Map(bulkRes.failed.map((f) => [f.id, f.error]));

      for (const op of esOps) {
        const listingId = op.op === 'upsert' ? op.doc.id : op.id;
        const errReason = failedById.get(listingId);
        if (!errReason) {
          if (op.op === 'upsert') report.esUpserts += 1;
          else report.esDeletes += 1;
          report.processed += 1;
          lastEsSyncAt = new Date().toISOString();
          await adminSb
            .from('search_sync_outbox')
            .update({ status: 'done', processed_at: new Date().toISOString(), last_error: null })
            .eq('id', op.outboxId);
        } else {
          const job = rows.find((r) => r.id === op.outboxId)!;
          const nextAttempts = job.attempts + 1;
          await adminSb
            .from('search_sync_outbox')
            .update({
              status: nextAttempts >= job.max_attempts ? 'dead_letter' : 'failed',
              attempts: nextAttempts,
              next_retry_at: nextRetryIso(nextAttempts),
              last_error: errReason.slice(0, 900),
            })
            .eq('id', op.outboxId);
          report.failed += 1;
          report.errors.push({ id: op.outboxId, error: errReason });
        }
      }
    } catch (err) {
      const msg = (err instanceof Error ? err.message : 'Elasticsearch bulk sync failed').slice(0, 900);
      for (const op of esOps) {
        const job = rows.find((r) => r.id === op.outboxId)!;
        const nextAttempts = job.attempts + 1;
        await adminSb
          .from('search_sync_outbox')
          .update({
            status: nextAttempts >= job.max_attempts ? 'dead_letter' : 'failed',
            attempts: nextAttempts,
            next_retry_at: nextRetryIso(nextAttempts),
            last_error: msg,
          })
          .eq('id', op.outboxId);
        report.failed += 1;
        report.errors.push({ id: op.outboxId, error: msg });
      }
    }
  }

  await adminSb.from('infra_worker_state').upsert({
    worker_name: workerId,
    status: report.failed > 0 ? 'degraded' : 'healthy',
    last_heartbeat_at: new Date().toISOString(),
    ...(lastEsSyncAt ? { last_es_sync_at: lastEsSyncAt } : {}),
    ...(lastEmbeddingSyncAt ? { last_embedding_sync_at: lastEmbeddingSyncAt } : {}),
    last_error: report.errors[0]?.error ?? null,
    metadata: {
      last_batch_picked: report.picked,
      last_batch_processed: report.processed,
      last_batch_failed: report.failed,
    },
  });

  return report;
}
