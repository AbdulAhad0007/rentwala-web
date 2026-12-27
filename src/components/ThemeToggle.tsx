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

function isDarkPref(pref: Pref): boolean {
  if (pref === 'dark') return true;
  if (pref === 'light') return false;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function apply(pref: Pref) {
  document.documentElement.classList.toggle('dark', isDarkPref(pref));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

/** Single-click Light <-> Dark toggle. Persists selection and applies immediately. */
export function ThemeToggle() {
  const pref = useSyncExternalStore(subscribe, read, () => 'light' as Pref);
  const dark = isDarkPref(pref);

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => read() === 'system' && apply('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <button
      type="button"
      onClick={() => {
        const nextPref: Pref = dark ? 'light' : 'dark';
        try {
          localStorage.setItem(KEY, nextPref);
        } catch {
          /* ignore */
        }
        apply(nextPref);
        window.dispatchEvent(new Event(EVENT));
      }}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-fg-muted transition hover:text-fg"
      aria-label={dark ? 'Theme: Dark. Click for Light.' : 'Theme: Light. Click for Dark.'}
    >
      <span aria-hidden="true">{dark ? '☾' : '☀'}</span>
      <span className="hidden sm:inline">{dark ? 'Dark' : 'Light'}</span>
    </button>
  );
}
