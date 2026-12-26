'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { msg91 } from '@rentwala/api';
import { otpStepSchema, phoneStepSchema } from '@rentwala/validation';
import { env } from '@/lib/env';
import { createClient } from '@/lib/supabase/client';

const RESEND_SECONDS = 30;

/**
 * "Login with mobile OTP" for the website via MSG91 OTP Widget + Supabase `msg91-otp-auth`.
 * `MSG91_AUTHKEY` lives only in Supabase Edge Function secrets.
 */
export function PhoneLogin({ next }: { next: string }) {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [reqId, setReqId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'send' | 'verify' | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();
  const [cooldown, setCooldown] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current);
  }, []);

  function startCooldown() {
    setCooldown(RESEND_SECONDS);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setCooldown((s) => {
        if (s <= 1 && timer.current) clearInterval(timer.current);
        return Math.max(0, s - 1);
      });
    }, 1000);
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    setMsg(undefined);
    const parsed = phoneStepSchema.safeParse({ phone });
    if (!parsed.success) return setMsg({ ok: false, text: parsed.error.issues[0]?.message ?? 'Enter a valid mobile number' });
    const e164 = parsed.data.phone;
    setBusy('send');
    try {
      const sb = createClient();
      const res = await msg91.sendMsg91Otp(sb, env.msg91, e164, 'login');
      if (res.autoAccessToken) {
        setBusy('verify');
        await msg91.completeMsg91Login(sb, e164, res.autoAccessToken);
        router.replace(next);
        router.refresh();
        return;
      }
      setSentTo(e164);
      setReqId(res.reqId);
      setCode('');
      startCooldown();
      setMsg({ ok: true, text: `OTP sent to +91 ${e164.slice(-10)}` });
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Could not send OTP';
      if (/rate limit|too many|after \d+ seconds/i.test(text)) startCooldown();
      setMsg({ ok: false, text });
    } finally {
      setBusy(null);
    }
  }

  async function resend() {
    if (!reqId || !sentTo) return void send();
    setMsg(undefined);
    setBusy('send');
    try {
      await msg91.retryMsg91Otp(env.msg91, reqId);
      startCooldown();
      setMsg({ ok: true, text: `OTP resent to +91 ${sentTo.slice(-10)}` });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Could not resend OTP' });
    } finally {
      setBusy(null);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!sentTo || !reqId) return;
    const parsed = otpStepSchema.safeParse({ phone: sentTo, token: code });
    if (!parsed.success) return setMsg({ ok: false, text: parsed.error.issues[0]?.message ?? 'Enter the 6-digit code' });
    setBusy('verify');
    setMsg(undefined);
    try {
      const sb = createClient();
      const accessToken = await msg91.verifyMsg91WidgetCode(env.msg91, reqId, parsed.data.token);
      await msg91.completeMsg91Login(sb, parsed.data.phone, accessToken);
      router.replace(next);
      router.refresh();
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Verification failed';
      setMsg({ ok: false, text: /expired|invalid/i.test(text) ? 'That code is wrong or has expired. Request a new code.' : text });
      setBusy(null);
    }
  }

  const input = 'h-12 w-full rounded-2xl border border-line-strong bg-surface px-4 outline-none focus:border-primary';
  const button = 'h-12 w-full rounded-2xl bg-primary font-bold text-white transition disabled:opacity-50';

  return (
    <div className="flex flex-col gap-3">
      {!sentTo ? (
        <form onSubmit={send} className="flex flex-col gap-3">
          <label htmlFor="login-phone" className="text-sm font-semibold text-fg-muted">Mobile number</label>
          <div className="flex items-center gap-2">
            <span className="flex h-12 items-center rounded-2xl border border-line-strong px-3 text-fg-muted">+91</span>
            <input
              id="login-phone" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={input}
              value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
          <button type="submit" className={button} disabled={busy !== null || cooldown > 0}>
            {busy === 'send' ? 'Sending…' : cooldown > 0 ? `Send OTP (${cooldown}s)` : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-3">
          <label htmlFor="login-otp" className="text-sm font-semibold text-fg-muted">6-digit OTP</label>
          <input
            id="login-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className={`${input} text-center text-xl tracking-[0.5em]`}
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
          <button type="submit" className={button} disabled={busy !== null || code.length !== 6}>
            {busy === 'verify' ? 'Verifying…' : 'Verify & sign in'}
          </button>
          <div className="flex justify-between text-sm">
            <button type="button" className="font-semibold text-fg-muted" onClick={() => { setSentTo(null); setReqId(null); setMsg(undefined); }}>Change number</button>
            <button type="button" className="font-bold text-primary disabled:text-fg-subtle" disabled={cooldown > 0 || busy !== null} onClick={() => void resend()}>
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-sm ${msg.ok ? 'text-success' : 'text-danger'}`}>{msg.text}</p>}
    </div>
  );
}
