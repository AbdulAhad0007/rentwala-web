/**
 * Client-side mirror of public.best_unit_price / calculate_booking_price.
 * Used ONLY for instant UI previews. The server quote (check_listing_availability)
 * is authoritative and is what gets stored on the booking.
 */
import type { PricingUnit } from '@rentwala/constants';

export const UNIT_MINUTES: Record<PricingUnit, number> = {
  hour: 60,
  day: 1440,
  week: 10080,
  month: 43200,
};

export interface UnitPrices {
  hour?: number | null;
  day?: number | null;
  week?: number | null;
  month?: number | null;
}

const ORDER: PricingUnit[] = ['month', 'week', 'day', 'hour'];

function best(minutes: number, units: number[], prices: number[], idx: number): number {
  if (minutes <= 0) return 0;
  const u = units[idx]!;
  const p = prices[idx]!;
  let result = Math.ceil(minutes / u) * p;
  if (idx < units.length - 1) {
    const full = Math.floor(minutes / u);
    const rem = minutes - full * u;
    result = Math.min(result, full * p + best(rem, units, prices, idx + 1));
    result = Math.min(result, best(minutes, units, prices, idx + 1));
  }
  return result;
}

/** Cheapest combination of unit prices for a duration. Returns paise, or null if no price set. */
export function bestUnitPrice(durationMinutes: number, prices: UnitPrices): number | null {
  const units: number[] = [];
  const amounts: number[] = [];
  for (const unit of ORDER) {
    const amount = prices[unit];
    if (amount != null) {
      units.push(UNIT_MINUTES[unit]);
      amounts.push(amount);
    }
  }
  if (units.length === 0) return null;
  return best(Math.ceil(durationMinutes), units, amounts, 0);
}

export interface QuotePreview {
  durationMinutes: number;
  subtotalPaise: number;
  serviceFeePaise: number;
  totalPaise: number;
}

export function previewQuote(
  start: Date,
  end: Date,
  prices: UnitPrices,
  serviceFeePercent = 0,
): QuotePreview | null {
  const durationMinutes = Math.ceil((end.getTime() - start.getTime()) / 60000);
  if (durationMinutes <= 0) return null;
  const subtotal = bestUnitPrice(durationMinutes, prices);
  if (subtotal == null) return null;
  const fee = Math.round((subtotal * serviceFeePercent) / 100);
  return { durationMinutes, subtotalPaise: subtotal, serviceFeePaise: fee, totalPaise: subtotal + fee };
}

/** Smallest priced unit — what map pins and cards display ("₹50 / hour"). */
export function displayPrice(prices: UnitPrices): { unit: PricingUnit; paise: number } | null {
  for (const unit of ['hour', 'day', 'week', 'month'] as const) {
    const v = prices[unit];
    if (v != null) return { unit, paise: v };
  }
  return null;
}
