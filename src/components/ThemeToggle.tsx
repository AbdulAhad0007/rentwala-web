'use client';

import { useEffect, useSyncExternalStore } from 'react';

type Pref = 'light' | 'dark' | 'system';
const KEY = 'rentwala.theme';
const EVENT = 'rentwala-theme-change';

/** Runs before paint (inlined in <head>) so the correct theme is applied with no flash. Light by default. */
export const themeInitScript = `(function(){try{var p=localStorage.getItem('${KEY}')||'light';var d=p==='dark'||(p==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

function read(): Pref {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'dark' || v === 'system' ? v : 'light';
  } catch {
    return 'light';
  }
}

function apply(pref: Pref) {
  const dark = pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function ThemeToggle() {
  // localStorage is an external store: read it with useSyncExternalStore (server snapshot = light).
  const pref = useSyncExternalStore(subscribe, read, () => 'light' as Pref);

  // Follow OS changes while on "system".
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => read() === 'system' && apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const next: Record<Pref, Pref> = { light: 'dark', dark: 'system', system: 'light' };
  const label: Record<Pref, string> = { light: 'Light', dark: 'Dark', system: 'System' };
  const icon: Record<Pref, string> = { light: '☀', dark: '☾', system: '◐' };

  return (
    <button
      type="button"
      onClick={() => {
        const p = next[pref];
        try {
          localStorage.setItem(KEY, p);
        } catch {
          /* ignore */
        }
        apply(p);
        window.dispatchEvent(new Event(EVENT));
      }}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-fg-muted transition hover:text-fg"
      aria-label={`Theme: ${label[pref]}. Click to change.`}
    >
      <span aria-hidden="true">{icon[pref]}</span>
      <span className="hidden sm:inline">{label[pref]}</span>
    </button>
  );
}
