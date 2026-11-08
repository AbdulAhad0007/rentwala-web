'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ACCOUNT_TYPES, INDIAN_STATES, type AccountType } from '@rentwala/constants';
import { profile as profileApi, storage } from '@rentwala/api';
import type { Profile } from '@rentwala/shared-types';
import { toAppError } from '@rentwala/utils';
import { profileDetailsSchema, toTenDigitPhone } from '@rentwala/validation';
import { createClient } from '@/lib/supabase/client';

const LABEL: Record<AccountType, string> = { renter: 'Rent spaces', owner: 'List my space', both: 'Both' };
const msg = (e: unknown) => toAppError((e as { cause?: unknown }).cause ?? e).message;
const input =
  'h-12 w-full rounded-xl border border-line bg-surface px-4 text-fg outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15';

export function OnboardingForm({ initial }: { initial: Profile }) {
  const sb = createClient();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [form, setForm] = useState({
    full_name: initial.full_name ?? '',
    contact_phone: toTenDigitPhone(initial.contact_phone),
    account_type: (initial.account_type ?? 'renter') as AccountType,
    address_line1: initial.address_line1 ?? '',
    address_line2: initial.address_line2 ?? '',
    city: initial.city ?? '',
    state: initial.state ?? '',
    postal_code: initial.postal_code ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ text: string; ok?: boolean } | null>(null);
  const avatar = storage.publicUrl(sb, 'avatars', p.avatar_path);

  const reload = async () => {
    const fresh = await profileApi.getMyProfile(sb, p.id);
    if (fresh) setP(fresh);
  };
  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value })),
    'aria-invalid': Boolean(errors[k]),
  });

  async function onAvatar(file: File | undefined) {
    if (!file) return;
    setBusy('avatar');
    setNotice(null);
    try {
      const path = await storage.uploadAvatar(sb, p.id, file, file.type, file.size);
      await profileApi.setAvatarPath(sb, p.id, path);
      await reload();
    } catch (e) {
      setNotice({ text: e instanceof Error && 'issues' in e ? 'Use a JPG, PNG or WEBP image up to 8 MB.' : msg(e) });
    } finally {
      setBusy(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const parsed = profileDetailsSchema.safeParse(form);
    if (!parsed.success) {
      const map: Record<string, string> = {};
      for (const i of parsed.error.issues) map[String(i.path[0])] ??= i.message;
      return setErrors(map);
    }
    const details = parsed.data;
    setErrors({});
    setBusy('save');
    try {
      await profileApi.updateProfileDetails(sb, p.id, details);
      await profileApi.completeProfile(sb);
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      setNotice({ text: msg(err) });
    } finally {
      setBusy(null);
    }
  }

  const err = (k: string) => (errors[k] ? <p className="mt-1 text-sm text-danger">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="flex items-center gap-4">
        <div className="grid size-20 place-items-center overflow-hidden rounded-full border-2 border-primary bg-primary-soft">
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="Profile photo" className="size-full object-cover" />
          ) : (
            <span className="text-2xl text-primary" aria-hidden="true">+</span>
          )}
        </div>
        <label className="cursor-pointer font-semibold text-primary">
          {busy === 'avatar' ? 'Uploading…' : avatar ? 'Change photo' : 'Add profile photo'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => onAvatar(e.target.files?.[0])} />
        </label>
      </div>

      <div>
        <label className="text-sm font-semibold text-fg-muted" htmlFor="full_name">Full legal name</label>
        <input id="full_name" className={input} autoComplete="name" {...field('full_name')} />
        {err('full_name')}
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-fg-muted">I want to</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {ACCOUNT_TYPES.map((t) => (
            <label key={t} className={`cursor-pointer rounded-xl border p-3 text-center text-sm font-semibold transition ${form.account_type === t ? 'border-primary bg-primary text-white' : 'border-line bg-surface'}`}>
              <input type="radio" name="account_type" className="sr-only" checked={form.account_type === t} onChange={() => setForm((f) => ({ ...f, account_type: t }))} />
              {LABEL[t]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-fg-muted" htmlFor="a1">Address</label>
          <input id="a1" className={input} autoComplete="street-address" {...field('address_line1')} />
          {err('address_line1')}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-fg-muted" htmlFor="a2">Address line 2 (optional)</label>
          <input id="a2" className={input} {...field('address_line2')} />
        </div>
        <div>
          <label className="text-sm font-semibold text-fg-muted" htmlFor="city">City</label>
          <input id="city" className={input} {...field('city')} />
          {err('city')}
        </div>
        <div>
          <label className="text-sm font-semibold text-fg-muted" htmlFor="pin">PIN code</label>
          <input id="pin" className={input} inputMode="numeric" maxLength={6} {...field('postal_code')} />
          {err('postal_code')}
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-semibold text-fg-muted" htmlFor="state">State</label>
          <select id="state" className={input} {...field('state')}>
            <option value="" disabled>Select your state</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {err('state')}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-fg-muted" htmlFor="phone">Mobile number</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-fg-muted">+91</span>
          <input
            id="phone"
            className={`${input} pl-14`}
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="9876543210"
            maxLength={10}
            pattern="[6-9][0-9]{9}"
            value={form.contact_phone}
            onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
            aria-invalid={Boolean(errors.contact_phone)}
          />
        </div>
        <p className="mt-1 text-xs text-fg-subtle">Shared with the other party only after a booking is confirmed.</p>
        {err('contact_phone')}
      </div>

      {notice && (
        <p role="status" className={`rounded-xl p-3 text-sm ${notice.ok ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>{notice.text}</p>
      )}
      <button type="submit" disabled={busy === 'save'} className="h-12 w-full rounded-2xl bg-primary font-bold text-white transition hover:bg-primary-pressed disabled:opacity-60">
        {busy === 'save' ? 'Saving…' : 'Continue'}
      </button>
    </form>
  );
}
