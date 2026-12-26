'use client';

import { useState } from 'react';
import type { FaqItem } from '@/lib/faq';

export function FaqAccordion({ items }: { items: readonly Pick<FaqItem, 'q' | 'a'>[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
      {items.map((item, idx) => {
        const open = openIndex === idx;
        return (
          <div key={item.q} className="px-5 py-4 sm:px-6 sm:py-5">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIndex(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left font-display text-base font-semibold text-fg transition hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:text-lg"
              >
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className={`grid size-7 shrink-0 place-items-center rounded-full bg-surface-muted text-sm font-bold text-primary transition-transform ${
                    open ? 'rotate-45' : ''
                  }`}
                >
                  +
                </span>
              </button>
            </h3>
            {open && <p className="mt-3 text-sm leading-relaxed text-fg-muted sm:text-base">{item.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
