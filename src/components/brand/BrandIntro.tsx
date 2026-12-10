'use client';

import { useEffect, useState } from 'react';
import { BRAND_MARK, SPLASH_TIMELINE } from '@rentwala/constants';

const KEY = 'rentwala.intro.seen';

/**
 * Splash intro for the website: plays the RentWala logo animation once per
 * browser session, then fades into the page. Colours come from CSS variables,
 * so it follows light/dark mode. Skipped entirely after the first view.
 */
export function BrandIntro() {
  const [state, setState] = useState<'pending' | 'playing' | 'leaving' | 'done'>('pending');

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === '1';
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* storage blocked: just play once */
    }
    // State changes happen in callbacks (not synchronously in the effect body).
    const raf = requestAnimationFrame(() => setState(seen ? 'done' : 'playing'));
    if (seen) return () => cancelAnimationFrame(raf);
    const t1 = setTimeout(() => setState('leaving'), SPLASH_TIMELINE.total + 200);
    const t2 = setTimeout(() => setState('done'), SPLASH_TIMELINE.total + 600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (state === 'done' || state === 'pending') return null;

  return (
    <div
      className={`rw-intro fixed inset-0 z-[100] flex items-center justify-center bg-bg ${state === 'leaving' ? 'leaving' : ''}`}
      role="presentation"
      onClick={() => setState('done')}
    >
      <svg viewBox="0 0 680 300" className="w-[min(92vw,560px)]" role="img" aria-label="RentWala">
        <defs>
          <clipPath id="rw-intro-disc">
            <circle cx="0" cy="-5" r="40" />
          </clipPath>
          <clipPath id="rw-intro-txt">
            <rect className="a rev" x="262" y="90" width="400" height="100" />
          </clipPath>
          <linearGradient id="rw-intro-pin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="[stop-color:#64748B] dark:[stop-color:#94A3B8]" />
            <stop offset="1" className="[stop-color:#475569] dark:[stop-color:#64748B]" />
          </linearGradient>
        </defs>
        <g transform="translate(150,120)">
          <ellipse className="a ring" cx="0" cy="118" rx="28" ry="8" fill="none" stroke="var(--rw-accent)" strokeWidth="2" />
          <ellipse className="a shadow" cx="0" cy="118" rx="28" ry="8" fill="var(--rw-accent)" fillOpacity="0.55" />
          <g className="a float">
            <g className="a drop">
              <path
                transform="translate(-80,-64)"
                d={BRAND_MARK.pin}
                fill="url(#rw-intro-pin)"
                stroke="url(#rw-intro-pin)"
                strokeWidth="4"
                strokeLinejoin="round"
              />
              <circle className="a disc fill-[#1E293B] dark:fill-[#0F172A]" cx="0" cy="-5" r="40" />
              <g clipPath="url(#rw-intro-disc)">
                <g className="a bld">
                  <path transform="translate(-80,-64)" d={BRAND_MARK.buildingLeft} fill="#F8FAFC" />
                  <path className="a shade" transform="translate(-80,-64)" d={BRAND_MARK.buildingRight} fill="#CBD5E1" />
                </g>
              </g>
            </g>
          </g>
        </g>
        <g clipPath="url(#rw-intro-txt)">
          <g className="a wm">
            <text
              x="270"
              y="162"
              fontSize="76"
              fontWeight="700"
              letterSpacing="-2"
              fill="var(--rw-wordmark)"
              style={{ fontFamily: 'var(--font-sora), system-ui, sans-serif' }}
            >
              RentWala
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
