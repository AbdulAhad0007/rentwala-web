'use client';

import { useState } from 'react';
import { email as emailSchema } from '@rentwala/validation';
import { buttonClass, inputClass } from '@/components/AuthCard';

export function ForgotForm({ initialEmail }: { initialEmail: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ message: string; devLink?: string } | null>(null);
  const [cooldown, setCooldown] = useState(0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? 'Enter a valid email address');
    setError(undefined);
    setBusy(true);
    try {
      const res = await fetch('/api/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: parsed.data }),
      });
      const json = (await res.json()) as { ok: boolean; message: string; devLink?: string };
      if (!json.ok) return setError(json.message);
      setSent({ message: json.message, devLink: json.devLink });
      // Avoid hammering "resend": 30 s cooldown.
      setCooldown(30);
      const t = setInterval(() => setCooldown((s) => (s <= 1 ? (clearInterval(t), 0) : s - 1)), 1000);
    } catch {
      setError('Network error. Check your internet and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {sent && (
        <div role="status" className="rounded-xl bg-success/10 p-4 text-sm text-fg">
          <p className="font-semibold text-success">Check your inbox ✉️</p>
          <p className="mt-1">{sent.message}</p>
          <p className="mt-1 text-fg-subtle">Don&apos;t see it? Check Spam / Promotions.</p>
          {sent.devLink && (
            <p className="mt-3 break-all rounded-lg bg-warning/15 p-2 text-xs">
              <strong>Dev mode (EmailJS keys not added yet):</strong>{' '}
              <a className="font-semibold text-primary underline" href={sent.devLink}>open reset link</a>
            </p>
          )}
        </div>
      )}
      <div>
        <label htmlFor="email" className="text-sm font-semibold text-fg-muted">Email</label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(error)}
          className={`${inputClass} mt-1.5`}
        />
        {error && <p role="alert" className="mt-1.5 text-sm text-danger">{error}</p>}
      </div>
      <button type="submit" disabled={busy || cooldown > 0} className={buttonClass}>
        {busy ? 'Sending…' : cooldown > 0 ? `Send again in ${cooldown}s` : sent ? 'Send link again' : 'Send reset link'}
      </button>
    </form>
  );
}
