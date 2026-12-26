/**
 * Admin services. Every call is authorised again in Postgres (assert_role) — the
 * admin UI hiding a button is never the security boundary.
 */
import type { AppRole, ListingStatus, ReportStatus, SupportTicketStatus, TicketPriority } from '@rentwala/constants';
import type { AdminDashboardStats, Listing, PlatformSetting, Profile, UserVerification } from '@rentwala/shared-types';
import { unwrap, unwrapRequired, type RentWalaClient } from './client';

export const getDashboardStats = async (sb: RentWalaClient) =>
  unwrapRequired<AdminDashboardStats>(await sb.rpc('admin_dashboard_stats'));

export async function getMyRoles(sb: RentWalaClient, userId: string): Promise<AppRole[]> {
  const rows = unwrap(await sb.from('user_roles').select('role').eq('user_id', userId)) as { role: AppRole }[] | null;
  return (rows ?? []).map((r) => r.role);
}

export async function searchUsers(sb: RentWalaClient, q: string, page = 0, pageSize = 25) {
  let query = sb
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(page * pageSize, page * pageSize + pageSize - 1);
  const term = q.trim().replace(/[%,()]/g, '');
  if (term) query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`);
  const res = await query;
  return { rows: (unwrap(res) ?? []) as Profile[], count: res.count ?? 0 };
}

export async function getListingsByStatus(sb: RentWalaClient, status: ListingStatus | 'all', page = 0, pageSize = 25) {
  let q = sb
    .from('rental_listings')
    .select('*', { count: 'exact' })
    .is('deleted_at', null)
    .order('submitted_at', { ascending: true, nullsFirst: false })
    .range(page * pageSize, page * pageSize + pageSize - 1);
  if (status !== 'all') q = q.eq('status', status);
  const res = await q;
  return { rows: (unwrap(res) ?? []) as Listing[], count: res.count ?? 0 };
}

export async function getPendingVerifications(sb: RentWalaClient) {
  const res = await sb
    .from('user_verifications')
    .select('*, documents:verification_documents(*)')
    .eq('status', 'pending')
    .order('submitted_at', { ascending: true });
  return (unwrap(res) ?? []) as (UserVerification & { documents: unknown[] })[];
}

export const reviewListing = async (sb: RentWalaClient, id: string, approve: boolean, reason?: string) =>
  unwrapRequired<Listing>(await sb.rpc('admin_review_listing', { p_listing: id, p_approve: approve, p_reason: reason ?? null }));

export const setListingStatus = async (sb: RentWalaClient, id: string, status: 'suspended' | 'removed' | 'active', reason: string) =>
  unwrapRequired<Listing>(await sb.rpc('admin_set_listing_status', { p_listing: id, p_status: status, p_reason: reason }));

export const reviewOwnerVerification = async (sb: RentWalaClient, userId: string, approve: boolean, reason?: string) =>
  unwrapRequired<UserVerification>(
    await sb.rpc('admin_review_owner_verification', { p_user: userId, p_approve: approve, p_reason: reason ?? null }),
  );

export const setAccountStatus = async (sb: RentWalaClient, userId: string, status: 'active' | 'suspended', reason: string) =>
  unwrapRequired<Profile>(await sb.rpc('admin_set_account_status', { p_user: userId, p_status: status, p_reason: reason }));

export const setRole = async (sb: RentWalaClient, userId: string, role: AppRole, grant: boolean) =>
  unwrap(await sb.rpc('admin_set_role', { p_user: userId, p_role: role, p_grant: grant }));

export const cancelBookingAsAdmin = async (sb: RentWalaClient, id: string, reason: string) =>
  unwrap(await sb.rpc('admin_cancel_booking', { p_booking: id, p_reason: reason }));

export const updateSetting = async (sb: RentWalaClient, key: string, value: unknown, reason?: string) =>
  unwrapRequired<PlatformSetting>(await sb.rpc('admin_update_setting', { p_key: key, p_value: value, p_reason: reason ?? null }));

export async function getSettings(sb: RentWalaClient): Promise<PlatformSetting[]> {
  return unwrap(await sb.from('platform_settings').select('*').order('key')) ?? [];
}

export const resolveReport = async (sb: RentWalaClient, id: string, status: ReportStatus, note?: string) =>
  unwrap(await sb.rpc('admin_resolve_report', { p_report: id, p_status: status, p_note: note ?? null }));

export const updateTicket = async (
  sb: RentWalaClient,
  id: string,
  patch: { status?: SupportTicketStatus; priority?: TicketPriority; assigned_to?: string | null },
) =>
  unwrap(
    await sb.rpc('admin_update_ticket', {
      p_ticket: id,
      p_status: patch.status ?? null,
      p_priority: patch.priority ?? null,
      p_assigned_to: patch.assigned_to ?? null,
    }),
  );

export const setReviewHidden = async (sb: RentWalaClient, id: string, hidden: boolean, reason: string) =>
  unwrap(await sb.rpc('admin_set_review_hidden', { p_review: id, p_hidden: hidden, p_reason: reason }));

export const sendNotification = async (sb: RentWalaClient, userId: string, title: string, body: string) =>
  unwrap(await sb.rpc('admin_send_notification', { p_user: userId, p_title: title, p_body: body }));

export const revealBankDetails = async (sb: RentWalaClient, userId: string, reason: string) =>
  unwrapRequired<Record<string, unknown>>(await sb.rpc('admin_reveal_bank_details', { p_user: userId, p_reason: reason }));

export async function getAuditLogs(sb: RentWalaClient, page = 0, pageSize = 50) {
  const res = await sb
    .from('admin_audit_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(page * pageSize, page * pageSize + pageSize - 1);
  return { rows: unwrap(res) ?? [], count: res.count ?? 0 };
}
