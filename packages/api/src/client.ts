import type { SupabaseClient } from '@supabase/supabase-js';
import { toAppError, type AppError } from '@rentwala/utils';

/** Every app passes its own configured client (SSR, browser, or React Native). */
export type RentWalaClient = SupabaseClient;

export class ApiError extends Error implements AppError {
  readonly code: string;
  readonly retryable: boolean;
  override readonly cause: unknown;
  constructor(err: AppError, cause: unknown) {
    super(err.message);
    this.name = 'ApiError';
    this.code = err.code;
    this.retryable = err.retryable;
    this.cause = cause;
  }
}

/** Unwraps a Supabase { data, error } response, converting errors to ApiError. */
export function unwrap<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw new ApiError(toAppError(res.error), res.error);
  return res.data;
}

export function unwrapRequired<T>(res: { data: T | null; error: unknown }, what = 'Resource'): NonNullable<T> {
  const data = unwrap(res);
  if (data == null) throw new ApiError({ code: 'not_found', message: `${what} not found`, retryable: false }, null);
  return data as NonNullable<T>;
}

/** For responses whose data is irrelevant (e.g. auth.updateUser). */
export function throwIfError(error: unknown): void {
  if (error) throw new ApiError(toAppError(error), error);
}

export function toIso(d: Date | string | undefined | null): string | null {
  if (d == null) return null;
  return typeof d === 'string' ? d : d.toISOString();
}

/**
 * Realtime channel name that is unique per subscription. supabase-js returns the
 * EXISTING channel when a topic is reused, and adding callbacks to an already
 * subscribed channel throws ("cannot add postgres_changes callbacks after subscribe()").
 * This happens when a screen re-mounts before the old channel is removed.
 * (Only for postgres_changes; presence/broadcast topics must stay shared.)
 */
export const uniqueTopic = (base: string) => `${base}:${Math.random().toString(36).slice(2, 10)}`;
