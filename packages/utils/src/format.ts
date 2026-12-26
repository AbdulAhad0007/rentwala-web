import { CURRENCY, DEFAULT_TIMEZONE, type PricingUnit } from '@rentwala/constants';

const inrWhole = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code,
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});
const inrFraction = new Intl.NumberFormat(CURRENCY.locale, {
  style: 'currency',
  currency: CURRENCY.code,
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

/** 15000 -> "₹150" ; 15050 -> "₹150.50" */
export function formatPaise(paise: number | null | undefined): string {
  if (paise == null || Number.isNaN(paise)) return '—';
  const fmt = paise % CURRENCY.minorUnit === 0 ? inrWhole : inrFraction;
  return fmt.format(paise / CURRENCY.minorUnit);
}

/** "₹150.50" / "150.5" -> 15050. Throws on invalid input. */
export function rupeesToPaise(rupees: string | number): number {
  const n = typeof rupees === 'number' ? rupees : Number(String(rupees).replace(/[₹,\s]/g, ''));
  if (!Number.isFinite(n) || n < 0) throw new Error('Invalid amount');
  return Math.round(n * CURRENCY.minorUnit);
}

export const UNIT_LABEL: Record<PricingUnit, string> = { hour: 'hour', day: 'day', week: 'week', month: 'month' };

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const d = Math.floor(minutes / 1440);
  const h = Math.floor((minutes % 1440) / 60);
  const m = minutes % 60;
  const parts: string[] = [];
  if (d) parts.push(`${d} ${d === 1 ? 'day' : 'days'}`);
  if (h) parts.push(`${h} ${h === 1 ? 'hr' : 'hrs'}`);
  if (m) parts.push(`${m} min`);
  return parts.join(' ');
}

/** Countdown label from seconds (server-computed). "58m", "3h 12m", "2d 4h". */
export function formatCountdown(seconds: number): string {
  if (seconds <= 0) return 'Expired';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${Math.max(m, 1)}m`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
}

export function formatDateTime(iso: string | Date, timeZone: string = DEFAULT_TIMEZONE): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(typeof iso === 'string' ? new Date(iso) : iso);
}

/**
 * Corrects for device clock skew using the server_time returned by RPCs.
 * Display-only; enforcement always happens in the database.
 */
export function createServerClock(serverTimeIso: string, receivedAt = Date.now()) {
  const offset = new Date(serverTimeIso).getTime() - receivedAt;
  return { now: () => new Date(Date.now() + offset), offsetMs: offset };
}
