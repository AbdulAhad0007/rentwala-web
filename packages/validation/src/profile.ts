import { z } from 'zod';
import { ACCOUNT_TYPES, DOCUMENT_TYPES, INDIAN_BANKS, INDIAN_STATES, UPLOAD_LIMITS, ifscMatchesBank, pinMatchesState } from '@rentwala/constants';
import { email, indianPhone, optionalText, otpCode, personName, pinCode, placeName, streetAddress } from './common';

export const addressSchema = z
  .object({
    address_line1: streetAddress(5),
    address_line2: optionalText(200),
    city: placeName('city'),
    state: z.enum(INDIAN_STATES, { error: 'Select your state' }),
    postal_code: pinCode,
    country: z.literal('IN').default('IN'),
  })
  .refine((a) => pinMatchesState(a.postal_code, a.state), {
    message: 'This PIN code does not belong to the selected state',
    path: ['postal_code'],
  });

/** Editable profile fields (mirrors the column grants on public.profiles). */
export const profileDetailsSchema = z
  .object({
    full_name: personName,
    contact_phone: indianPhone,
    account_type: z.enum(ACCOUNT_TYPES, { error: 'Choose an account type' }),
  })
  .and(addressSchema);
export type ProfileDetailsInput = z.input<typeof profileDetailsSchema>;
export type ProfileDetails = z.output<typeof profileDetailsSchema>;

/** Owner payout bank account. Account number is entered twice to avoid typos. */
export const bankDetailsSchema = z
  .object({
    account_holder_name: personName,
    bank_name: z.enum(INDIAN_BANKS, { error: 'Select your bank' }),
    account_number: z
      .string()
      .transform((v) => v.replace(/\s/g, ''))
      .pipe(z.string().regex(/^\d{9,18}$/, 'Account number must be 9 to 18 digits')),
    confirm_account_number: z.string().transform((v) => v.replace(/\s/g, '')),
    ifsc: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Enter a valid 11-character IFSC (e.g. SBIN0001234)'),
    branch_name: z.string().trim().min(2, 'Enter the branch name').max(120),
  })
  .refine((v) => !/^(\d)\1+$/.test(v.account_number), { message: 'Enter a real account number', path: ['account_number'] })
  .refine((v) => v.account_number === v.confirm_account_number, {
    message: 'Account numbers do not match',
    path: ['confirm_account_number'],
  })
  .refine((v) => ifscMatchesBank(v.ifsc, v.bank_name), {
    message: 'This IFSC belongs to a different bank. Check the bank name or IFSC.',
    path: ['ifsc'],
  });
export type BankDetailsInput = z.input<typeof bankDetailsSchema>;
export type BankDetails = z.output<typeof bankDetailsSchema>;

/** Owners (and "both") must add payout bank details; renters skip them. */
export const needsBankDetails = (accountType: string) => accountType === 'owner' || accountType === 'both';

export const phoneStepSchema = z.object({ phone: indianPhone });
export const otpStepSchema = z.object({ phone: indianPhone, token: otpCode });
export const emailStepSchema = z.object({ email });

export const notificationPrefsSchema = z.object({
  push: z.boolean(),
  email: z.boolean(),
  booking: z.boolean(),
  listing: z.boolean(),
  marketing: z.boolean(),
});

export const preferencesSchema = z.object({
  theme_preference: z.enum(['light', 'dark', 'system']),
  locale: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),
  notification_prefs: notificationPrefsSchema,
});

export const imageFileSchema = z.object({
  mimeType: z.enum(UPLOAD_LIMITS.imageMimeTypes, { error: 'Use a JPG, PNG, WEBP or HEIC image' }),
  size: z.number().int().positive().max(UPLOAD_LIMITS.imageMaxBytes, 'Image must be 8 MB or smaller'),
});

/** A photo picked on the device before compression (compressed copy is checked by imageFileSchema). */
export const pickedImageSchema = z.object({
  mimeType: z.string().regex(/^image\//, 'Choose an image file'),
  size: z.number().int().nonnegative().max(50 * 1024 * 1024, 'Photo must be 50 MB or smaller'),
});

export const documentFileSchema = z.object({
  mimeType: z.enum(UPLOAD_LIMITS.documentMimeTypes, { error: 'Use a JPG, PNG, WEBP or PDF file' }),
  size: z.number().int().positive().max(UPLOAD_LIMITS.documentMaxBytes, 'File must be 10 MB or smaller'),
});

export const verificationDocumentSchema = z.object({
  document_type: z.enum(DOCUMENT_TYPES),
  file: documentFileSchema,
});

export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});
export type LoginInput = z.input<typeof loginSchema>;

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirm_password: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.password === v.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;

/** Sign-up collects every profile detail up front (stored as auth metadata, re-validated by the DB). */
export const signUpSchema = z
  .object({
    email,
    password: passwordSchema,
    confirm_password: z.string(),
  })
  .and(profileDetailsSchema)
  .refine((v) => v.password === v.confirm_password, { message: 'Passwords do not match', path: ['confirm_password'] });
export type SignUpInput = z.input<typeof signUpSchema>;
