import { describe, expect, it } from 'vitest';
import { bestUnitPrice, displayPrice, previewQuote } from './pricing';
import { formatCountdown, formatDuration, formatPaise, rupeesToPaise } from './format';
import { boundsToSearchArea } from './geo';

// These cases are identical to the SQL assertions in supabase/tests — the two
// implementations must agree.
describe('bestUnitPrice (mirror of public.best_unit_price)', () => {
  const prices = { hour: 5000, day: 30000 };
  it('25h -> 1 day + 1 hour', () => expect(bestUnitPrice(1500, prices)).toBe(35000));
  it('20h -> rounds up to 1 day', () => expect(bestUnitPrice(1200, prices)).toBe(30000));
  it('90 min hourly -> 2 hours', () => expect(bestUnitPrice(90, { hour: 5000 })).toBe(10000));
  it('skips a larger unit when smaller is cheaper', () =>
    expect(bestUnitPrice(1500, { hour: 1000, day: 30000 })).toBe(25000));
  it('3h hourly', () => expect(bestUnitPrice(180, prices)).toBe(15000));
  it('returns null without prices', () => expect(bestUnitPrice(60, {})).toBeNull());
  it('daily only, 3h -> 1 day', () => expect(bestUnitPrice(180, { day: 30000 })).toBe(30000));
  it('weekly + daily, 9 days -> 1 week + 2 days', () =>
    expect(bestUnitPrice(9 * 1440, { day: 30000, week: 150000 })).toBe(210000));
});

describe('previewQuote', () => {
  it('adds service fee', () => {
    const s = new Date('2026-01-01T10:00:00Z');
    const e = new Date('2026-01-01T13:00:00Z');
    expect(previewQuote(s, e, { hour: 5000 }, 5)).toEqual({
      durationMinutes: 180,
      subtotalPaise: 15000,
      serviceFeePaise: 750,
      totalPaise: 15750,
    });
  });
  it('rejects inverted ranges', () => {
    const s = new Date('2026-01-01T10:00:00Z');
    expect(previewQuote(s, s, { hour: 5000 })).toBeNull();
  });
});

describe('format', () => {
  it('formats paise as INR', () => {
    expect(formatPaise(15000)).toBe('₹150');
    expect(formatPaise(15050)).toBe('₹150.50');
  });
  it('parses rupees', () => {
    expect(rupeesToPaise('₹1,250.50')).toBe(125050);
    expect(() => rupeesToPaise('abc')).toThrow();
  });
  it('durations and countdowns', () => {
    expect(formatDuration(1500)).toBe('1 day 1 hr');
    expect(formatCountdown(3500)).toBe('58m');
    expect(formatCountdown(0)).toBe('Expired');
  });
  it('display price picks smallest unit', () => {
    expect(displayPrice({ day: 30000, hour: 5000 })).toEqual({ unit: 'hour', paise: 5000 });
  });
});

describe('geo', () => {
  it('bounds to search radius', () => {
    const { center, radiusM } = boundsToSearchArea({ north: 19.0, south: 18.9, east: 72.9, west: 72.8 });
    expect(center.lat).toBeCloseTo(18.95);
    expect(radiusM).toBeGreaterThan(7000);
    expect(radiusM).toBeLessThan(8000);
  });
});
