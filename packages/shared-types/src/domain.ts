/**
 * Domain types matching the SQL schema and RPC return shapes in supabase/migrations.
 * After migrations are applied, run `pnpm db:types` to also generate
 * database.generated.ts (full table typings) from the live schema.
 */
import type {
  AccountStatus,
  AccountType,
  BookingStatus,
  DocumentType,
  ListingStatus,
  NotificationType,
  PaymentStatus,
  PayoutStatus,
  PricingUnit,
  ReportReason,
  ReportStatus,
  ReportTarget,
  SupportTicketCategory,
  SupportTicketStatus,
  TicketPriority,
  VerificationStatus,
} from '@rentwala/constants';

export type ISODateString = string;
export type Paise = number;

export interface NotificationPrefs {
  push: boolean;
  email: boolean;
  booking: boolean;
  listing: boolean;
  marketing: boolean;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  email_verified: boolean;
  phone: string | null;
  phone_verified: boolean;
  contact_phone: string | null;
  avatar_path: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  account_type: AccountType | null;
  locale: string;
  theme_preference: 'light' | 'dark' | 'system';
  notification_prefs: NotificationPrefs;
  profile_completed_at: ISODateString | null;
  account_status: AccountStatus;
  status_reason: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface PublicProfile {
  id: string;
  display_name: string | null;
  avatar_path: string | null;
  is_verified_owner: boolean;
  phone_verified: boolean;
  email_verified: boolean;
  member_since: ISODateString;
}

export interface UserVerification {
  user_id: string;
  status: VerificationStatus;
  submitted_at: ISODateString | null;
  reviewed_by: string | null;
  reviewed_at: ISODateString | null;
  rejection_reason: string | null;
  updated_at: ISODateString;
}

export interface VerificationDocument {
  id: string;
  user_id: string;
  document_type: DocumentType;
  storage_path: string;
  status: VerificationStatus;
  reviewed_at: ISODateString | null;
  rejection_reason: string | null;
  created_at: ISODateString;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  active_listings?: number;
}

/** Row returned by public.search_listings(). */
export interface ListingSearchResult {
  id: string;
  title: string;
  category_id: string;
  category_slug: string;
  category_name: string;
  lat: number;
  lng: number;
  is_exact_location: boolean;
  locality: string | null;
  city: string | null;
  distance_m: number;
  cover_image_path: string | null;
  display_unit: PricingUnit;
  display_price_paise: Paise;
  quote_total_paise: Paise | null;
  available_until: ISODateString | null;
  seconds_until_expiry: number | null;
  owner_verified: boolean;
  rating_avg: number | null;
  rating_count: number;
  server_time: ISODateString;
}

export interface UnitPricing {
  hour: Paise | null;
  day: Paise | null;
  week: Paise | null;
  month: Paise | null;
  currency?: string;
}

/** JSON returned by public.get_listing(). */
export interface ListingDetail {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  status: ListingStatus;
  category: { id: string; slug: string; name: string; icon: string | null };
  location: { lat: number; lng: number; is_exact: boolean } | null;
  locality: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  pricing: UnitPricing;
  min_duration_minutes: number;
  max_duration_minutes: number | null;
  available_from: ISODateString | null;
  available_until: ISODateString | null;
  timezone: string;
  amenities: string[];
  rules: string | null;
  restrictions: string | null;
  attributes: Record<string, unknown>;
  is_verified_listing: boolean;
  rating_avg: number | null;
  rating_count: number;
  /** Optional area size (merged in by listings.getListing). */
  area_size?: number | null;
  area_unit?: string | null;
  images: { id: string; path: string; width: number | null; height: number | null; alt: string | null }[];
  weekly_hours: { weekday: number; start: string; end: string }[];
  owner: PublicProfile | null;
  private: {
    lat: number;
    lng: number;
    address_line1: string;
    address_line2: string | null;
    landmark: string | null;
    access_instructions: string | null;
  } | null;
  viewer: { is_owner: boolean; is_staff: boolean; has_confirmed_booking: boolean };
  moderation: {
    submitted_at: ISODateString | null;
    reviewed_at: ISODateString | null;
    rejection_reason: string | null;
    status_reason: string | null;
  } | null;
  server_time: ISODateString;
}

/** Owner-side listing row (public.rental_listings). */
export interface Listing {
  id: string;
  owner_id: string;
  category_id: string;
  title: string;
  description: string;
  status: ListingStatus;
  locality: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  show_exact_location: boolean;
  price_hour_paise: Paise | null;
  price_day_paise: Paise | null;
  price_week_paise: Paise | null;
  price_month_paise: Paise | null;
  currency: string;
  min_duration_minutes: number;
  max_duration_minutes: number | null;
  available_from: ISODateString | null;
  available_until: ISODateString | null;
  timezone: string;
  amenities: string[];
  rules: string | null;
  restrictions: string | null;
  area_size: number | null;
  area_unit: string | null;
  submitted_at: ISODateString | null;
  approved_at: ISODateString | null;
  rejection_reason: string | null;
  status_reason: string | null;
  rating_avg: number | null;
  rating_count: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface Quote {
  duration_minutes: number;
  currency: string;
  rates: UnitPricing;
  subtotal_paise: Paise;
  service_fee_percent: number;
  service_fee_paise: Paise;
  total_paise: Paise;
  commission_percent: number;
  commission_paise: Paise;
  owner_earnings_paise: Paise;
}

export interface AvailabilityCheck {
  available: boolean;
  reason: string | null;
  server_time: ISODateString;
  quote: Quote | null;
}

export interface Booking {
  id: string;
  listing_id: string;
  renter_id: string;
  owner_id: string;
  parent_booking_id: string | null;
  start_at: ISODateString;
  end_at: ISODateString;
  status: BookingStatus;
  pricing_breakdown: Quote;
  subtotal_paise: Paise;
  service_fee_paise: Paise;
  total_paise: Paise;
  commission_paise: Paise;
  owner_earnings_paise: Paise;
  currency: string;
  renter_message: string | null;
  owner_response: string | null;
  cancellation_reason: string | null;
  cancelled_by: string | null;
  request_expires_at: ISODateString;
  payment_due_at: ISODateString | null;
  approved_at: ISODateString | null;
  confirmed_at: ISODateString | null;
  completed_at: ISODateString | null;
  cancelled_at: ISODateString | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface BookingWithListing extends Booking {
  listing: Pick<Listing, 'id' | 'title' | 'locality' | 'city'> & { cover_image_path?: string | null };
}

export interface BookingStatusHistory {
  id: string;
  booking_id: string;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  changed_by: string | null;
  reason: string | null;
  created_at: ISODateString;
}

export interface BookingMessage {
  id: string;
  booking_id: string;
  sender_id: string;
  body: string;
  read_at: ISODateString | null;
  created_at: ISODateString;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: ISODateString | null;
  created_at: ISODateString;
}

export interface Review {
  id: string;
  booking_id: string;
  listing_id: string;
  reviewer_id: string;
  reviewee_id: string;
  direction: 'renter_to_owner' | 'owner_to_renter';
  rating: number;
  comment: string | null;
  created_at: ISODateString;
}

export interface PaymentTransaction {
  id: string;
  booking_id: string;
  payer_id: string;
  kind: 'payment' | 'refund';
  provider: 'razorpay' | 'cashfree';
  provider_order_id: string | null;
  provider_payment_id: string | null;
  amount_paise: Paise;
  currency: string;
  status: PaymentStatus;
  failure_reason: string | null;
  created_at: ISODateString;
}

export interface OwnerPayout {
  id: string;
  owner_id: string;
  booking_id: string;
  gross_paise: Paise;
  commission_paise: Paise;
  amount_paise: Paise;
  status: PayoutStatus;
  scheduled_for: ISODateString | null;
  paid_at: ISODateString | null;
  created_at: ISODateString;
}

export interface SupportTicket {
  id: string;
  user_id: string;
  subject: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  priority: TicketPriority;
  booking_id: string | null;
  listing_id: string | null;
  assigned_to: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: ReportTarget;
  target_id: string;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  resolution_note: string | null;
  created_at: ISODateString;
}

export interface PlatformSetting {
  key: string;
  value: unknown;
  description: string | null;
  is_public: boolean;
  updated_at: ISODateString;
}

export interface AdminAuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  reason: string | null;
  before_data: unknown;
  after_data: unknown;
  created_at: ISODateString;
}

export interface AdminDashboardStats {
  generated_at: ISODateString;
  users_total: number;
  users_suspended: number;
  users_new_7d: number;
  owners_verified: number;
  verifications_pending: number;
  listings_total: number;
  listings_active: number;
  listings_pending_review: number;
  listings_expired: number;
  bookings_total: number;
  bookings_pending: number;
  bookings_confirmed: number;
  bookings_completed: number;
  payments_captured_paise: Paise;
  refunds_paise: Paise;
  platform_revenue_paise: Paise;
  reports_open: number;
  tickets_open: number;
}

/** JSON returned by public.get_public_profile(). */
export interface PublicUserProfile {
  id: string;
  display_name: string;
  avatar_path: string | null;
  is_verified_owner: boolean;
  member_since: ISODateString;
  rating_avg: number | null;
  rating_count: number;
  listing_count: number;
  is_owner: boolean;
  my_rating: number | null;
}

/** public.owner_ratings row. */
export interface OwnerRating {
  id: string;
  owner_id: string;
  rater_id: string;
  rating: number;
  comment: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}
