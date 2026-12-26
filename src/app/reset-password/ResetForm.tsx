'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { passwordSchema } from '@/lib/shared/validation';
import { buttonClass, inputClass } from '@/components/AuthCard';

const RULES = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'A letter', test: (p: string) => /[A-Za-z]/.test(p) },
  { label: 'A number', test: (p: string) => /\d/.test(p) },
];

function Eye({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><path d="m1 1 22 22" /></svg>
  ) : (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" /><circle cx="12" cy="12" r="3" /></svg>
  );
}

function PasswordInput({ id, label, value, onChange, show, onToggle, autoComplete, invalid }: {
  id: string; label: string; value: string; onChange: (v: string) => void; show: boolean; onToggle: () => void; autoComplete: string; invalid?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-fg-muted">{label}</label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid}
          maxLength={72}
          className={`${inputClass} pr-12`}
        />
        <button type="button" onClick={onToggle} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-fg-subtle hover:text-primary">
          <Eye open={show} />
        </button>
      </div>
    </div>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string>();
  const [expired, setExpired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  // After success, open the app's login screen.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => {
      window.location.href = done;
    }, 1500);
    return () => clearTimeout(t);
  }, [done]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const pw = passwordSchema.safeParse(password);
    if (!pw.success) return setError(pw.error.issues[0]?.message);
    if (password !== confirm) return setError('Passwords do not match');
    setError(undefined);
    setBusy(true);
    try {
      const res = await fetch('/api/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirm }),
      });
      const json = (await res.json()) as { ok: boolean; message?: string; code?: string; redirectTo?: string };
      if (!json.ok) {
        setExpired(!!json.code);
        return setError(json.message ?? 'Could not reset the password.');
      }
      setDone(json.redirectTo ?? 'rentwala://login');
    } catch {
      setError('Network error. Check your internet and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="space-y-5 text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-success/15 text-3xl">✓</div>
        <div>
          <p className="font-display text-xl font-bold">Password changed</p>
          <p className="mt-1 text-fg-muted">Opening the RentWala app so you can log in with your new password…</p>
        </div>
        <a href={done} className={buttonClass}>Open RentWala app</a>
        <p className="text-xs text-fg-subtle">You were signed out on all devices for safety.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <PasswordInput id="password" label="New password" value={password} onChange={setPassword} show={show} onToggle={() => setShow((s) => !s)} autoComplete="new-password" invalid={!!error} />
      <ul className="grid grid-cols-3 gap-2 text-xs">
        {RULES.map((r) => {
          const ok = r.test(password);
          return (
            <li key={r.label} className={`rounded-lg px-2 py-1.5 text-center font-semibold ${ok ? 'bg-success/12 text-success' : 'bg-surface-muted text-fg-subtle'}`}>
              {ok ? '✓ ' : ''}{r.label}
            </li>
          );
        })}
      </ul>
      <PasswordInput id="confirm" label="Confirm new password" value={confirm} onChange={setConfirm} show={show} onToggle={() => setShow((s) => !s)} autoComplete="new-password" invalid={!!error && password !== confirm} />
      {confirm.length > 0 && confirm !== password && <p className="-mt-3 text-sm text-danger">Passwords do not match</p>}
      {error && (
        <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm text-danger">
          {error} {expired && <Link href="/forgot-password" className="font-bold underline">Request a new link</Link>}
        </p>
      )}
      <button type="submit" disabled={busy} className={buttonClass}>{busy ? 'Saving…' : 'Reset password'}</button>
    </form>
  );
}
