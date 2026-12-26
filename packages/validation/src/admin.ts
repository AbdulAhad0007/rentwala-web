import { z } from 'zod';
import { APP_ROLES, REPORT_STATUSES, SUPPORT_TICKET_CATEGORIES } from '@rentwala/constants';
import { optionalText, uuid } from './common';

export const reasonText = z.string().trim().min(3, 'A reason is required').max(1000);

export const moderationDecisionSchema = z
  .object({
    id: uuid,
    approve: z.boolean(),
    reason: optionalText(1000),
  })
  .refine((d) => d.approve || (d.reason?.length ?? 0) >= 3, {
    message: 'A rejection reason is required',
    path: ['reason'],
  });

export const listingStatusActionSchema = z.object({
  id: uuid,
  status: z.enum(['suspended', 'removed', 'active']),
  reason: reasonText,
});

export const accountStatusActionSchema = z.object({
  user_id: uuid,
  status: z.enum(['active', 'suspended']),
  reason: reasonText,
});

export const roleActionSchema = z.object({
  user_id: uuid,
  role: z.enum(APP_ROLES).exclude(['user']),
  grant: z.boolean(),
});

export const categorySchema = z.object({
  id: uuid.optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'lowercase-with-dashes'),
  name: z.string().trim().min(2).max(60),
  description: optionalText(300),
  icon: optionalText(40),
  sort_order: z.number().int().min(0).max(10000).default(0),
  is_active: z.boolean().default(true),
});

export const reportResolutionSchema = z.object({
  id: uuid,
  status: z.enum(REPORT_STATUSES),
  note: optionalText(2000),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4).max(160),
  category: z.enum(SUPPORT_TICKET_CATEGORIES),
  body: z.string().trim().min(10, 'Please describe the issue').max(5000),
  booking_id: uuid.optional(),
  listing_id: uuid.optional(),
});

export const percentSettingSchema = z.number().min(0).max(50);
