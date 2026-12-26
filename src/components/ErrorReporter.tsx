'use client';

import { useEffect } from 'react';
import { errorToContext, logClientEvent } from '@/lib/shared/logging';
import { createClient } from '@/lib/supabase/client';

/** Sends uncaught browser errors to System logs. */
export function ErrorReporter({ source }: { source: 'admin' | 'web' }) {
  useEffect(() => {
    const sb = createClient();
    const report = (e: unknown, kind: string) => {
      const { message, context } = errorToContext(e);
      void logClientEvent(sb, source, 'error', message, { ...context, kind, url: location.pathname, ua: navigator.userAgent.slice(0, 160) });
    };
    const onError = (ev: ErrorEvent) => report(ev.error ?? ev.message, 'window.error');
    const onRejection = (ev: PromiseRejectionEvent) => report(ev.reason, 'unhandledrejection');
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, [source]);
  return null;
}
