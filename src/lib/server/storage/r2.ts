import { S3Client } from "bun";
import {
  R2_ACCESS_KEY_ID,
  R2_ACCOUNT_ID,
  R2_PRIVATE_BUCKET,
  R2_PUBLIC_BUCKET,
  R2_SECRET_ACCESS_KEY
} from "$app/env/private";
import { PUBLIC_MEDIA_URL } from "$app/env/public";

export const ALLOWED_PUBLIC_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif"
] as const;

export const ALLOWED_REPORT_MIMES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
] as const;

export const PUBLIC_MEDIA_FOLDERS = [
  "cities",
  "specialties",
  "treatments",
  "hospitals",
  "doctors",
  "articles",
  "editor"
] as const;

export type PublicImageMime = (typeof ALLOWED_PUBLIC_IMAGE_MIMES)[number];
export type ReportMime = (typeof ALLOWED_REPORT_MIMES)[number];
export type PublicMediaFolder = (typeof PUBLIC_MEDIA_FOLDERS)[number];

export const MAX_PUBLIC_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_REPORT_BYTES = 10 * 1024 * 1024;

const MIME_TO_EXT: Record<PublicImageMime | ReportMime, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif"
};

const r2Endpoint = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

const publicR2 = new S3Client({
  accessKeyId: R2_ACCESS_KEY_ID,
  secretAccessKey: R2_SECRET_ACCESS_KEY,
  bucket: R2_PUBLIC_BUCKET,
  endpoint: r2Endpoint
});

const privateR2 = new S3Client({
  accessKeyId: R2_ACCESS_KEY_ID,
  secretAccessKey: R2_SECRET_ACCESS_KEY,
  bucket: R2_PRIVATE_BUCKET,
  endpoint: r2Endpoint
});

function hasBytesAt(bytes: Uint8Array, offset: number, signature: readonly number[]): boolean {
  if (bytes.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[offset + i] !== signature[i]) return false;
  }
  return true;
}

function readAscii(bytes: Uint8Array, start: number, end: number): string {
  if (bytes.length < end) return "";
  let out = "";
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

/**
 * Inspects file header magic bytes rather than trusting client MIME headers or file extensions.
 * Returns the detected MIME type if it is in `allowedMimes`, otherwise `null`.
 */
export function validateMagicBytes<T extends PublicImageMime | ReportMime>(
  bytes: Uint8Array,
  allowedMimes: readonly T[]
): T | null {
  let detected: (PublicImageMime | ReportMime) | null = null;

  // PDF: "%PDF-"
  if (hasBytesAt(bytes, 0, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    detected = "application/pdf";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  else if (hasBytesAt(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    detected = "image/png";
  }
  // JPEG: FF D8 FF
  else if (hasBytesAt(bytes, 0, [0xff, 0xd8, 0xff])) {
    detected = "image/jpeg";
  }
  // WebP: "RIFF" .... "WEBP"
  else if (
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === "RIFF" &&
    readAscii(bytes, 8, 12) === "WEBP"
  ) {
    detected = "image/webp";
  }
  // AVIF (ISO BMFF): .... "ftyp" followed by avif/avis major or compatible brand
  else if (bytes.length >= 12 && readAscii(bytes, 4, 8) === "ftyp") {
    const majorBrand = readAscii(bytes, 8, 12);
    if (majorBrand === "avif" || majorBrand === "avis") {
      detected = "image/avif";
    } else {
      // Check compatible brands (4-byte tags starting at offset 16, bounded within first 64 bytes)
      const scanLimit = Math.min(bytes.length, 64);
      for (let offset = 16; offset + 4 <= scanLimit; offset += 4) {
        const brand = readAscii(bytes, offset, offset + 4);
        if (brand === "avif" || brand === "avis") {
          detected = "image/avif";
          break;
        }
      }
    }
  }

  if (!detected) return null;
  return (allowedMimes as readonly string[]).includes(detected) ? (detected as T) : null;
}

/** Sanitizes a filename for use in `Content-Disposition` headers. */
export function sanitizeDownloadFilename(filename: string): string {
  const base = filename.split(/[/\\]/).pop() ?? "report";
  const cleaned = base.replace(/[^\w.\-() ]+/g, "_").trim();
  return cleaned.slice(0, 120) || "report";
}

/**
 * Issues a short-lived presigned PUT URL for direct browser-to-R2 public media uploads.
 * Does not sign `response-content-type` (which is GET-only in S3/R2).
 */
export function presignPublicImageUpload(input: {
  folder: PublicMediaFolder;
  mimeType: PublicImageMime;
  sizeBytes: number;
}): { uploadUrl: string; r2Key: string; publicUrl: string } {
  if (!(ALLOWED_PUBLIC_IMAGE_MIMES as readonly string[]).includes(input.mimeType)) {
    throw new Error(`Unsupported image MIME type: ${input.mimeType}`);
  }
  if (
    !Number.isFinite(input.sizeBytes) ||
    input.sizeBytes <= 0 ||
    input.sizeBytes > MAX_PUBLIC_IMAGE_BYTES
  ) {
    throw new Error(`Image size must be between 1 byte and ${MAX_PUBLIC_IMAGE_BYTES} bytes`);
  }

  const ext = MIME_TO_EXT[input.mimeType];
  const r2Key = `media/${input.folder}/${crypto.randomUUID()}.${ext}`;
  const uploadUrl = publicR2.presign(r2Key, {
    method: "PUT",
    expiresIn: 300
  });

  return {
    uploadUrl,
    r2Key,
    publicUrl: `${PUBLIC_MEDIA_URL}/${r2Key}`
  };
}

/**
 * Validates magic bytes and streams a patient medical report directly into the private R2 bucket.
 */
export async function uploadPrivateReport(input: {
  inquiryId: string;
  bytes: Uint8Array;
  originalFilename: string;
}): Promise<{ r2Key: string; mimeType: ReportMime; sizeBytes: number }> {
  if (input.bytes.byteLength === 0 || input.bytes.byteLength > MAX_REPORT_BYTES) {
    throw new Error(`Report size must be between 1 byte and ${MAX_REPORT_BYTES} bytes`);
  }

  const detectedMime = validateMagicBytes(input.bytes, ALLOWED_REPORT_MIMES);
  if (!detectedMime) {
    throw new Error("Invalid or unsupported medical report file format");
  }

  const ext = MIME_TO_EXT[detectedMime];
  const r2Key = `reports/${input.inquiryId}/${crypto.randomUUID()}.${ext}`;

  await privateR2.file(r2Key).write(input.bytes, { type: detectedMime });

  return {
    r2Key,
    mimeType: detectedMime,
    sizeBytes: input.bytes.byteLength
  };
}

/**
 * Generates a 60-second presigned GET URL with attachment Content-Disposition for staff downloads.
 */
export function presignPrivateReportDownload(r2Key: string, originalFilename: string): string {
  const safeName = sanitizeDownloadFilename(originalFilename);
  return privateR2.presign(r2Key, {
    method: "GET",
    expiresIn: 60,
    contentDisposition: `attachment; filename="${safeName}"`
  });
}

/** Deletes an object from the specified R2 bucket. */
export async function deleteR2Object(bucket: "public" | "private", r2Key: string): Promise<void> {
  const client = bucket === "public" ? publicR2 : privateR2;
  await client.delete(r2Key);
}
