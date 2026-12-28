import { createHash } from 'node:crypto';
import { getRedis, hashKeyPart } from './redis';

export const EMBEDDING_DIM = 768;
const EMBED_TIMEOUT_MS = 4500;

export interface EmbeddingProviderResult {
  vector: number[];
  model: string;
}

export function formatPgVectorLiteral(vec: readonly number[]): string {
  if (vec.length !== EMBEDDING_DIM) {
    throw new Error(`Expected ${EMBEDDING_DIM}-dimensional embedding, received ${vec.length}`);
  }
  return `[${vec.map((n) => (Number.isFinite(n) ? Number(n.toFixed(6)) : 0)).join(',')}]`;
}

export function buildListingEmbeddingInput(listing: {
  title: string;
  description: string;
  categoryName: string;
  locality: string | null;
  city: string | null;
  state: string | null;
  amenities?: string[];
  rules?: string | null;
  displayPriceLabel?: string | null;
}): { text: string; contentHash: string } {
  const parts = [
    `Space Title: ${listing.title}`,
    `Category: ${listing.categoryName}`,
    listing.locality || listing.city || listing.state
      ? `Location: ${[listing.locality, listing.city, listing.state].filter(Boolean).join(', ')}`
      : null,
    listing.displayPriceLabel ? `Rate: ${listing.displayPriceLabel}` : null,
    listing.amenities?.length ? `Amenities: ${listing.amenities.join(', ')}` : null,
    `Description: ${listing.description}`,
    listing.rules ? `Rules: ${listing.rules}` : null,
  ].filter(Boolean);

  const text = parts.join('\n').slice(0, 6000);
  const contentHash = createHash('sha256').update(text).digest('hex');
  return { text, contentHash };
}

async function generateOpenAiEmbedding(text: string, apiKey: string): Promise<EmbeddingProviderResult> {
  const model = process.env.OPENAI_EMBEDDING_MODEL?.trim() || 'text-embedding-3-small';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EMBED_TIMEOUT_MS);
  try {
    const res = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, input: text, dimensions: EMBEDDING_DIM }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`OpenAI embedding HTTP ${res.status}`);
    }
    const json = (await res.json()) as { data?: Array<{ embedding?: number[] }> };
    const vector = json.data?.[0]?.embedding;
    if (!Array.isArray(vector) || vector.length !== EMBEDDING_DIM) {
      throw new Error('OpenAI embedding returned unexpected dimensions');
    }
    return { vector, model: `${model}-${EMBEDDING_DIM}` };
  } finally {
    clearTimeout(timer);
  }
}

async function generateGeminiEmbedding(text: string, apiKey: string): Promise<EmbeddingProviderResult> {
  const model = process.env.GEMINI_EMBEDDING_MODEL?.trim() || 'text-embedding-004';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), EMBED_TIMEOUT_MS);
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:embedContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: { parts: [{ text }] },
        outputDimensionality: EMBEDDING_DIM,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Gemini embedding HTTP ${res.status}`);
    }
    const json = (await res.json()) as { embedding?: { values?: number[] } };
    const vector = json.embedding?.values;
    if (!Array.isArray(vector) || vector.length !== EMBEDDING_DIM) {
      throw new Error('Gemini embedding returned unexpected dimensions');
    }
    return { vector, model: `${model}-${EMBEDDING_DIM}` };
  } finally {
    clearTimeout(timer);
  }
}

export class EmbeddingService {
  isConfigured(): boolean {
    return Boolean(process.env.OPENAI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim());
  }

  getProviderName(): 'openai' | 'gemini' | 'none' {
    if (process.env.OPENAI_API_KEY?.trim()) return 'openai';
    if (process.env.GEMINI_API_KEY?.trim()) return 'gemini';
    return 'none';
  }

  async generateEmbedding(text: string): Promise<EmbeddingProviderResult | null> {
    const cleaned = text.trim();
    if (!cleaned) return null;

    const openaiKey = process.env.OPENAI_API_KEY?.trim();
    if (openaiKey) {
      return await generateOpenAiEmbedding(cleaned, openaiKey);
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (geminiKey) {
      return await generateGeminiEmbedding(cleaned, geminiKey);
    }

    return null;
  }

  /**
   * Generates or retrieves a cached query embedding (1h TTL) for natural-language semantic searches.
   * Returns null gracefully if no server-side embedding provider is configured or if the provider fails.
   */
  async getQueryEmbeddingCached(query: string): Promise<EmbeddingProviderResult | null> {
    const normalized = query.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized || !this.isConfigured()) return null;

    const redis = getRedis();
    const cacheKey = `rw:vecq:${hashKeyPart(normalized)}`;
    try {
      const { value } = await redis.getOrSet<EmbeddingProviderResult | null>(
        cacheKey,
        3600,
        async () => await this.generateEmbedding(normalized),
        { shouldCache: (v) => v !== null },
      );
      return value;
    } catch {
      return null;
    }
  }
}

export function getEmbeddingService(): EmbeddingService {
  return new EmbeddingService();
}
