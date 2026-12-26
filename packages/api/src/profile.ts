import {
  bankDetailsSchema,
  loginSchema,
  profileDetailsSchema,
  resetPasswordSchema,
  signUpSchema,
  type BankDetailsInput,
  type LoginInput,
  type ProfileDetailsInput,
  type ResetPasswordInput,
  type SignUpInput,
} from '@rentwala/validation';
import type { DocumentType } from '@rentwala/constants';
import type { Notification, NotificationPrefs, Profile, UserVerification, VerificationDocument } from '@rentwala/shared-types';
import { ApiError, throwIfError, uniqueTopic, unwrap, unwrapRequired, type RentWalaClient } from './client';

export async function getMyProfile(sb: RentWalaClient, userId: string): Promise<Profile | null> {
  return unwrap(await sb.from('profiles').select('*').eq('id', userId).maybeSingle());
}

export async function updateProfileDetails(sb: RentWalaClient, userId: string, input: ProfileDetailsInput) {
  const d = profileDetailsSchema.parse(input);
  return unwrapRequired<Profile>(
    await sb
      .from('profiles')
      .update({
        full_name: d.full_name,
        contact_phone: d.contact_phone,
        account_type: d.account_type,
        address_line1: d.address_line1,
        address_line2: d.address_line2 ?? null,
        city: d.city,
        state: d.state,
        postal_code: d.postal_code,
        country: d.country,
      })
      .eq('id', userId)
      .select()
      .single(),
  );
}

export type OwnerBankDetails = {
  user_id: string;
  account_holder_name: string;
  bank_name: string;
  account_number: string;
  ifsc: string;
  branch_name: string;
  updated_at: string;
};

export async function getMyBankDetails(sb: RentWalaClient, userId: string): Promise<OwnerBankDetails | null> {
  return unwrap(await sb.from('owner_bank_details').select('*').eq('user_id', userId).maybeSingle());
}

/** Inserts or replaces the signed-in owner's payout bank account. */
export async function saveBankDetails(sb: RentWalaClient, userId: string, input: BankDetailsInput) {
  const d = bankDetailsSchema.parse(input);
  return unwrapRequired<OwnerBankDetails>(
    await sb
      .from('owner_bank_details')
      .upsert(
        {
          user_id: userId,
          account_holder_name: d.account_holder_name,
          bank_name: d.bank_name,
          account_number: d.account_number,
          ifsc: d.ifsc,
          branch_name: d.branch_name,
        },
        { onConflict: 'user_id' },
      )
      .select()
      .single(),
  );
}

export async function setAvatarPath(sb: RentWalaClient, userId: string, path: string) {
  unwrap(await sb.from('profiles').update({ avatar_path: path }).eq('id', userId));
}

export async function updatePreferences(
  sb: RentWalaClient,
  userId: string,
  prefs: Partial<{ theme_preference: Profile['theme_preference']; locale: string; notification_prefs: NotificationPrefs }>,
) {
  unwrap(await sb.from('profiles').update(prefs).eq('id', userId));
}

/** Server validates every requirement (verified phone + email, address, photo...). */
export const completeProfile = async (sb: RentWalaClient) =>
  unwrapRequired<Profile>(await sb.rpc('complete_profile'));

// ------------------------------------------------------------- email + password (Supabase Auth)

/**
 * Creates the account and signs the user in. All details travel as user metadata and
 * are written to public.profiles by the database trigger. Requires Supabase Auth
 * "Confirm email" to be OFF (no email verification in this product version).
 */
export async function signUpWithEmail(sb: RentWalaClient, input: SignUpInput, bank?: BankDetailsInput) {
  const d = signUpSchema.parse(input);
  // Validate bank details before creating the account so a typo never leaves a half-finished sign-up.
  const bankDetails = bank ? bankDetailsSchema.parse(bank) : undefined;
  const res = await sb.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      data: {
        full_name: d.full_name,
        contact_phone: d.contact_phone,
        account_type: d.account_type,
        address_line1: d.address_line1,
        address_line2: d.address_line2 ?? null,
        city: d.city,
        state: d.state,
        postal_code: d.postal_code,
      },
    },
  });
  throwIfError(res.error);
  if (!res.data.session) {
    // Supabase did not return a session: try a normal login once.
    const login = await sb.auth.signInWithPassword({ email: d.email, password: d.password });
    if (login.error) {
      throw new ApiError(
        {
          code: 'email_confirmation_enabled',
          message: 'Account created, but Supabase requires email confirmation. Turn off "Confirm email" in Supabase → Authentication → Sign In / Providers → Email.',
          retryable: false,
        },
        login.error,
      );
    }
  }
  // Requires the session established above (RLS: owners write only their own row).
  if (bankDetails && res.data.user) await saveBankDetails(sb, res.data.user.id, bankDetails);
}

export async function signInWithEmail(sb: RentWalaClient, input: LoginInput) {
  const d = loginSchema.parse(input);
  throwIfError((await sb.auth.signInWithPassword({ email: d.email, password: d.password })).error);
}

/** Updates the signed-in user's password after verified reset/auth. */
export async function updateMyPassword(sb: RentWalaClient, input: ResetPasswordInput) {
  const d = resetPasswordSchema.parse(input);
  throwIfError((await sb.auth.updateUser({ password: d.password })).error);
}

/** Deletes (or anonymises, if marketplace history must be retained) the signed-in account, then signs out locally. */
export async function deleteMyAccount(sb: RentWalaClient): Promise<'deleted' | 'anonymised'> {
  const result = unwrapRequired<'deleted' | 'anonymised'>(await sb.rpc('delete_my_account'));
  await sb.auth.signOut({ scope: 'local' });
  return result;
}

// ------------------------------------------------------------- SMS OTP (Supabase Auth + 2Factor Send SMS hook)
//
// Supabase Auth generates and verifies every code. The SMS itself is delivered by the
// `send-sms-2factor` Edge Function (Auth hook). No provider key ever reaches a client.

/** Admin switch (platform_settings.sms_otp_enabled, public). False when unset or unreadable. */
export async function isSmsOtpEnabled(sb: RentWalaClient): Promise<boolean> {
  const { data, error } = await sb
    .from('platform_settings')
    .select('value')
    .eq('key', 'sms_otp_enabled')
    .maybeSingle<{ value: unknown }>();
  return !error && data?.value === true;
}

/**
 * Log in with mobile OTP. Never creates an account: the number must already be
 * verified on an existing account (Supabase finds the user by phone).
 */
export async function sendLoginOtp(sb: RentWalaClient, phoneE164: string, captchaToken?: string) {
  const { error } = await sb.auth.signInWithOtp({ phone: phoneE164, options: { shouldCreateUser: false, captchaToken } });
  if (error && /signups? not allowed|user not found/i.test(error.message)) {
    throw new ApiError(
      {
        code: 'phone_not_registered',
        message: 'No account is linked to this mobile number. Log in with email once and verify your number first.',
        retryable: false,
      },
      error,
    );
  }
  throwIfError(error);
}

/** Verifies the login code; on success Supabase returns a session for that existing user. */
export async function verifyLoginOtp(sb: RentWalaClient, phoneE164: string, token: string) {
  return unwrap(await sb.auth.verifyOtp({ phone: phoneE164, token, type: 'sms' }));
}

/** Signed-in user: attach + verify a mobile number (Supabase sends a phone_change OTP). */
export async function startPhoneChange(sb: RentWalaClient, phoneE164: string) {
  const { error } = await sb.auth.updateUser({ phone: phoneE164 });
  const text = `${error?.message ?? ''} ${(error as { code?: string } | null)?.code ?? ''}`;
  if (error && /already (been )?registered|already exists|phone_exists/i.test(text)) {
    throw new ApiError({ code: 'phone_taken', message: 'This mobile number is already linked to another account.', retryable: false }, error);
  }
  throwIfError(error);
}

export async function verifyPhoneChange(sb: RentWalaClient, phoneE164: string, token: string) {
  return unwrap(await sb.auth.verifyOtp({ phone: phoneE164, token, type: 'phone_change' }));
}

/** Mobile (phone users): attach an email; Supabase sends a confirmation link/OTP. */
export async function startEmailChange(sb: RentWalaClient, email: string, redirectTo?: string) {
  throwIfError((await sb.auth.updateUser({ email }, redirectTo ? { emailRedirectTo: redirectTo } : undefined)).error);
}

export async function verifyEmailChange(sb: RentWalaClient, email: string, token: string) {
  return unwrap(await sb.auth.verifyOtp({ email, token, type: 'email_change' }));
}

// ------------------------------------------------------------- owner verification

export async function getMyVerification(sb: RentWalaClient, userId: string) {
  const [v, docs] = await Promise.all([
    sb.from('user_verifications').select('*').eq('user_id', userId).maybeSingle(),
    sb.from('verification_documents').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
  ]);
  return {
    verification: unwrap(v) as UserVerification | null,
    documents: (unwrap(docs) ?? []) as VerificationDocument[],
  };
}

export async function addVerificationDocument(sb: RentWalaClient, userId: string, type: DocumentType, storagePath: string) {
  unwrap(
    await sb.from('verification_documents').insert({ user_id: userId, document_type: type, storage_path: storagePath }),
  );
}

export const submitOwnerVerification = async (sb: RentWalaClient) =>
  unwrapRequired<UserVerification>(await sb.rpc('submit_owner_verification'));

// ------------------------------------------------------------- notifications + push

export async function getNotifications(sb: RentWalaClient, limit = 50): Promise<Notification[]> {
  return unwrap(await sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(limit)) ?? [];
}

export async function markNotificationsRead(sb: RentWalaClient, ids: string[]) {
  if (!ids.length) return;
  unwrap(await sb.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids));
}

export async function registerPushToken(
  sb: RentWalaClient,
  userId: string,
  token: string,
  platform: 'ios' | 'android',
  deviceName?: string,
) {
  unwrap(
    await sb.from('push_tokens').upsert(
      { user_id: userId, token, platform, device_name: deviceName ?? null, last_seen_at: new Date().toISOString() },
      { onConflict: 'token' },
    ),
  );
}

export async function removePushToken(sb: RentWalaClient, token: string) {
  unwrap(await sb.from('push_tokens').delete().eq('token', token));
}

/** Realtime: new notifications for the signed-in user (RLS applies). */
export function subscribeToNotifications(sb: RentWalaClient, userId: string, onInsert: (n: Notification) => void) {
  const channel = sb
    .channel(uniqueTopic(`notifications:${userId}`))
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
      (payload) => onInsert(payload.new as Notification),
    )
    .subscribe();
  return () => {
    void sb.removeChannel(channel);
  };
}
