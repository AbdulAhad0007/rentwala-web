/**
 * Domain enums. These MUST mirror the Postgres enum types defined in
 * supabase/migrations/*_enums.sql. Change both together.
 */

export const ACCOUNT_TYPES = ['renter', 'owner', 'both'] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const APP_ROLES = ['user', 'support', 'moderator', 'admin', 'super_admin'] as const;
export type AppRole = (typeof APP_ROLES)[number];
export const ADMIN_ROLES: readonly AppRole[] = ['support', 'moderator', 'admin', 'super_admin'];

export const ACCOUNT_STATUSES = ['active', 'suspended', 'deleted'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const VERIFICATION_STATUSES = ['unverified', 'pending', 'approved', 'rejected'] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const DOCUMENT_TYPES = ['aadhaar', 'pan', 'passport', 'driving_licence', 'voter_id', 'property_proof', 'other'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const LISTING_STATUSES = ['draft', 'pending_review', 'active', 'rejected', 'paused', 'expired', 'suspended', 'removed'] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

export const PRICING_UNITS = ['hour', 'day', 'week', 'month'] as const;
export type PricingUnit = (typeof PRICING_UNITS)[number];

export const BOOKING_STATUSES = [
  'pending',
  'approved',
  'rejected',
  'awaiting_payment',
  'confirmed',
  'active',
  'completed',
  'cancelled',
  'expired',
  'refunded',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Statuses that occupy the listing's calendar (enforced by an exclusion constraint in SQL). */
export const BLOCKING_BOOKING_STATUSES: readonly BookingStatus[] = ['approved', 'awaiting_payment', 'confirmed', 'active'];

export const PAYOUT_STATUSES = ['pending', 'on_hold', 'processing', 'paid', 'failed', 'cancelled'] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

export const PAYMENT_STATUSES = ['created', 'pending', 'authorized', 'captured', 'failed', 'refund_pending', 'refunded', 'partially_refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  'booking_requested',
  'booking_approved',
  'booking_rejected',
  'booking_cancelled',
  'booking_expired',
  'booking_confirmed',
  'booking_reminder',
  'booking_completed',
  'booking_message',
  'chat_message',
  'review_received',
  'payment_update',
  'listing_approved',
  'listing_rejected',
  'listing_suspended',
  'listing_expiring',
  'listing_expired',
  'verification_approved',
  'verification_rejected',
  'account_status',
  'support_update',
  'system',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const TICKET_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export const SUPPORT_TICKET_CATEGORIES = ['account', 'booking', 'listing', 'payment', 'verification', 'safety', 'other'] as const;
export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORIES)[number];

export const REPORT_REASONS = ['fraud', 'misleading', 'unsafe', 'inappropriate', 'spam', 'harassment', 'not_available', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const SUPPORT_TICKET_STATUSES = ['open', 'in_progress', 'waiting_on_user', 'resolved', 'closed'] as const;
export type SupportTicketStatus = (typeof SUPPORT_TICKET_STATUSES)[number];

export const REPORT_STATUSES = ['open', 'investigating', 'actioned', 'dismissed'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const REPORT_TARGETS = ['listing', 'user', 'review', 'booking'] as const;
export type ReportTarget = (typeof REPORT_TARGETS)[number];

export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const; // 0 = Sunday (matches Postgres EXTRACT(DOW))
export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** Storage bucket ids — mirror supabase/migrations/*_storage.sql. */
export const STORAGE_BUCKETS = {
  avatars: 'avatars', // public read
  listingImages: 'listing-images', // public read, owner write
  verificationDocuments: 'verification-documents', // private
  supportAttachments: 'support-attachments', // private
} as const;

/** Upload limits — enforced again by bucket config + server validation. */
export const UPLOAD_LIMITS = {
  imageMaxBytes: 8 * 1024 * 1024,
  documentMaxBytes: 10 * 1024 * 1024,
  listingMaxImages: 12,
  imageMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/heic'] as const,
  documentMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] as const,
} as const;

export const CURRENCY = { code: 'INR', symbol: '₹', locale: 'en-IN', minorUnit: 100 } as const;
export const DEFAULT_TIMEZONE = 'Asia/Kolkata';
export const DEFAULT_COUNTRY = 'IN';

/** Quick-pick rental durations for the Explore screen (minutes). */
export const DURATION_PRESETS = [
  { key: '1h', label: '1 hour', minutes: 60 },
  { key: '3h', label: '3 hours', minutes: 180 },
  { key: '5h', label: '5 hours', minutes: 300 },
  { key: '1d', label: '1 day', minutes: 1440 },
  { key: '1w', label: '1 week', minutes: 10080 },
] as const;

export const SEARCH_RADIUS_OPTIONS_KM = [1, 2, 5, 10, 25, 50] as const;
export const DEFAULT_SEARCH_RADIUS_KM = 5;
export const MAX_SEARCH_RADIUS_KM = 100;

/** Optional listing area size units (stored in rental_listings.area_unit). */
export const AREA_UNITS = ['sqft', 'sqm', 'gaj', 'acre', 'bigha'] as const;
export type AreaUnit = (typeof AREA_UNITS)[number];
export const AREA_UNIT_LABELS: Record<AreaUnit, string> = {
  sqft: 'sq ft',
  sqm: 'sq mtr',
  gaj: 'gaj',
  acre: 'acre',
  bigha: 'bigha',
};
