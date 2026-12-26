import { ApiError, uniqueTopic, unwrap, unwrapRequired, type RentWalaClient } from './client';

export type ChatBackground = 'system' | 'light' | 'dark';

export interface ConversationSummary {
  id: string;
  other_id: string;
  other_name: string;
  other_avatar_path: string | null;
  listing_id: string | null;
  listing_title: string | null;
  last_message_at: string | null;
  last_message_preview: string | null;
  last_sender_id: string | null;
  unread_count: number;
  pinned_at: string | null;
  background: ChatBackground;
}

export interface ConversationInfo {
  id: string;
  other: { id: string; name: string; avatar_path: string | null };
  listing_id: string | null;
  listing_title: string | null;
  pinned_at: string | null;
  cleared_at: string | null;
  background: ChatBackground;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export const MAX_PINNED_CHATS = 4;
export const MAX_MESSAGE_LENGTH = 2000;

/** Opens (or reuses) the 1-to-1 conversation with another user; returns its id. */
export async function startConversation(sb: RentWalaClient, otherUserId: string, listingId?: string | null) {
  return unwrapRequired<string>(await sb.rpc('start_conversation', { p_other: otherUserId, p_listing: listingId ?? null }));
}

export async function listConversations(sb: RentWalaClient): Promise<ConversationSummary[]> {
  return unwrap(await sb.rpc('list_my_conversations')) ?? [];
}

export async function getConversation(sb: RentWalaClient, id: string) {
  return unwrapRequired<ConversationInfo>(await sb.rpc('get_conversation', { p_conversation: id }));
}

/** Newest-first page of messages (after the caller's "clear chat" point, if any). */
export async function listMessages(
  sb: RentWalaClient,
  conversationId: string,
  opts: { clearedAt?: string | null; before?: string; limit?: number } = {},
): Promise<ChatMessage[]> {
  let q = sb
    .from('chat_messages')
    .select('id, conversation_id, sender_id, body, read_at, created_at')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(opts.limit ?? 50);
  if (opts.clearedAt) q = q.gt('created_at', opts.clearedAt);
  if (opts.before) q = q.lt('created_at', opts.before);
  return unwrap(await q) ?? [];
}

export async function sendMessage(sb: RentWalaClient, conversationId: string, senderId: string, body: string) {
  const text = body.trim();
  if (!text) throw new ApiError({ code: 'invalid', message: 'Type a message', retryable: false }, null);
  if (text.length > MAX_MESSAGE_LENGTH) {
    throw new ApiError({ code: 'invalid', message: `Messages can be up to ${MAX_MESSAGE_LENGTH} characters`, retryable: false }, null);
  }
  return unwrapRequired<ChatMessage>(
    await sb.from('chat_messages').insert({ conversation_id: conversationId, sender_id: senderId, body: text }).select().single(),
  );
}

export const markRead = async (sb: RentWalaClient, conversationId: string) =>
  unwrap(await sb.rpc('mark_conversation_read', { p_conversation: conversationId }));

export const setPinned = async (sb: RentWalaClient, conversationId: string, pinned: boolean) =>
  unwrap<string | null>(await sb.rpc('set_conversation_pinned', { p_conversation: conversationId, p_pinned: pinned }));

export const clearConversation = async (sb: RentWalaClient, conversationId: string) =>
  unwrapRequired<string>(await sb.rpc('clear_conversation', { p_conversation: conversationId }));

export const setBackground = async (sb: RentWalaClient, conversationId: string, background: ChatBackground) =>
  unwrap(await sb.rpc('set_conversation_background', { p_conversation: conversationId, p_background: background }));

/** Owner phone for the Call button (only after the owner accepts the caller's booking). */
export const getListingContact = async (sb: RentWalaClient, listingId: string) =>
  unwrapRequired<{ full_name: string | null; phone: string | null }>(await sb.rpc('get_listing_contact', { p_listing: listingId }));

/** Live messages + read receipts for one conversation. */
export function subscribeToConversation(
  sb: RentWalaClient,
  conversationId: string,
  handlers: { onInsert: (m: ChatMessage) => void; onUpdate: (m: ChatMessage) => void; onReady?: () => void },
) {
  const filter = `conversation_id=eq.${conversationId}`;
  const channel = sb
    .channel(uniqueTopic(`chat:${conversationId}`))
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter }, (p) => handlers.onInsert(p.new as ChatMessage))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_messages', filter }, (p) => handlers.onUpdate(p.new as ChatMessage))
    // Once live, the caller re-fetches the latest page so nothing sent during the handshake is missed.
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') handlers.onReady?.();
    });
  return () => {
    void sb.removeChannel(channel);
  };
}

/** Fires when any of the user's conversations changes (new message → chat list / unread badge refresh). */
export function subscribeToMyConversations(sb: RentWalaClient, userId: string, onChange: () => void) {
  const channel = sb
    .channel(uniqueTopic(`my-chats:${userId}`))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations', filter: `user_a=eq.${userId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations', filter: `user_b=eq.${userId}` }, onChange)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_messages' }, onChange)
    .subscribe();
  return () => {
    void sb.removeChannel(channel);
  };
}
