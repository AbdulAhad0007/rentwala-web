import { STORAGE_BUCKETS, UPLOAD_LIMITS } from '@rentwala/constants';
import { imageFileSchema, documentFileSchema, uuid as uuidSchema } from '@rentwala/validation';
import { ApiError, unwrap, type RentWalaClient } from './client';

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'application/pdf': 'pdf',
};

function safeExt(mimeType: string): string {
  const ext = EXT[mimeType];
  if (!ext) throw new ApiError({ code: 'invalid_file_type', message: 'Unsupported file format.', retryable: false }, null);
  return ext;
}

function safeUuid(id: string, label: string): string {
  const res = uuidSchema.safeParse(id);
  if (!res.success) throw new ApiError({ code: 'invalid', message: `Invalid ${label}`, retryable: false }, null);
  return res.data;
}

/** Random UUID v4 filename (supports Hermes where crypto.randomUUID may be absent). */
function randomId(): string {
  const c = (globalThis as { crypto?: Partial<Crypto> }).crypto;
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  const bytes = new Uint8Array(16);
  if (typeof c?.getRandomValues === 'function') c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Body may be a Blob/File (web) or ArrayBuffer (React Native via base64 decode). */
type UploadBody = Blob | ArrayBuffer | Uint8Array;

async function upload(sb: RentWalaClient, bucket: string, path: string, body: UploadBody, mimeType: string) {
  if (path.includes('..') || path.includes('\\') || path.startsWith('/')) {
    throw new ApiError({ code: 'invalid_path', message: 'Invalid upload path.', retryable: false }, null);
  }
  unwrap(await sb.storage.from(bucket).upload(path, body, { contentType: mimeType, upsert: false, cacheControl: '31536000' }));
  return path;
}

export async function uploadAvatar(sb: RentWalaClient, userId: string, body: UploadBody, mimeType: string, size: number) {
  imageFileSchema.parse({ mimeType, size });
  const uid = safeUuid(userId, 'user id');
  return upload(sb, STORAGE_BUCKETS.avatars, `${uid}/${randomId()}.${safeExt(mimeType)}`, body, mimeType);
}

export async function uploadListingImage(
  sb: RentWalaClient,
  ownerId: string,
  listingId: string,
  body: UploadBody,
  mimeType: string,
  size: number,
  position: number,
  dims?: { width: number; height: number },
) {
  imageFileSchema.parse({ mimeType, size });
  const oid = safeUuid(ownerId, 'owner id');
  const lid = safeUuid(listingId, 'listing id');
  if (!Number.isInteger(position) || position < 0 || position >= UPLOAD_LIMITS.listingMaxImages) {
    throw new ApiError({ code: 'invalid', message: 'Too many photos', retryable: false }, null);
  }
  const path = await upload(
    sb,
    STORAGE_BUCKETS.listingImages,
    `${oid}/${lid}/${randomId()}.${safeExt(mimeType)}`,
    body,
    mimeType,
  );
  unwrap(
    await sb.from('rental_images').insert({
      listing_id: lid,
      storage_path: path,
      position,
      width: dims?.width ?? null,
      height: dims?.height ?? null,
    }),
  );
  return path;
}

export async function removeListingImage(sb: RentWalaClient, imageId: string, path: string) {
  const id = safeUuid(imageId, 'image id');
  if (path.includes('..') || path.includes('\\') || path.startsWith('/')) {
    throw new ApiError({ code: 'invalid_path', message: 'Invalid image path.', retryable: false }, null);
  }
  unwrap(await sb.from('rental_images').delete().eq('id', id));
  unwrap(await sb.storage.from(STORAGE_BUCKETS.listingImages).remove([path]));
}

export async function reorderListingImages(sb: RentWalaClient, orderedIds: string[]) {
  await Promise.all(
    orderedIds.map(async (id, position) => unwrap(await sb.from('rental_images').update({ position }).eq('id', safeUuid(id, 'image id')))),
  );
}

export async function uploadVerificationDocument(
  sb: RentWalaClient,
  userId: string,
  body: UploadBody,
  mimeType: string,
  size: number,
) {
  documentFileSchema.parse({ mimeType, size });
  const uid = safeUuid(userId, 'user id');
  return upload(sb, STORAGE_BUCKETS.verificationDocuments, `${uid}/${randomId()}.${safeExt(mimeType)}`, body, mimeType);
}

/** Public buckets: stable CDN URL. */
export function publicUrl(sb: RentWalaClient, bucket: 'avatars' | 'listing-images', path: string | null | undefined) {
  if (!path) return null;
  return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

/** Private buckets: short-lived signed URL (owner or authorised staff only, per policy). */
export async function signedUrl(sb: RentWalaClient, bucket: 'verification-documents' | 'support-attachments', path: string, expiresIn = 300) {
  return unwrap(await sb.storage.from(bucket).createSignedUrl(path, expiresIn))?.signedUrl ?? null;
}
