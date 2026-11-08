import { BRAND_COLORS, BRAND_MARK } from '@rentwala/constants';

/**
 * Brand mark rendered twice (light + dark palettes) and toggled by the `.dark`
 * class — no hydration flash and no JS needed to adapt to the theme.
 */
export function LogoMark({ className = 'h-8 w-auto' }: { className?: string }) {
  return (
    <>
      <MarkSvg mode="light" className={`${className} dark:hidden`} />
      <MarkSvg mode="dark" className={`${className} hidden dark:block`} />
    </>
  );
}

function MarkSvg({ mode, className }: { mode: 'light' | 'dark'; className: string }) {
  const c = BRAND_COLORS[mode];
  const id = `rw-mark-${mode}`;
  return (
    <svg viewBox="10 0 140 180" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.pinTop} />
          <stop offset="1" stopColor={c.pinBottom} />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <circle {...BRAND_MARK.disc} />
        </clipPath>
      </defs>
      <path d={BRAND_MARK.pin} fill={`url(#${id}-g)`} stroke={`url(#${id}-g)`} strokeWidth={4} strokeLinejoin="round" />
      <circle {...BRAND_MARK.disc} fill={c.disc} />
      <g clipPath={`url(#${id}-c)`}>
        <path d={BRAND_MARK.buildingLeft} fill={c.buildingLight} />
        <path d={BRAND_MARK.buildingRight} fill={c.buildingShade} />
      </g>
    </svg>
  );
}

export function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: ['h-6', 'text-lg'], md: ['h-8', 'text-[1.4rem]'], lg: ['h-11', 'text-3xl'] }[size];
  return (
    <span className="inline-flex items-center gap-2" aria-label="RentWala">
      <LogoMark className={`${s[0]} w-auto shrink-0`} />
      <span className={`font-display ${s[1]} font-bold tracking-tight text-wordmark`}>RentWala</span>
    </span>
  );
}
