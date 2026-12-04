import { error, json } from "@sveltejs/kit";
import * as z from "zod";
import type { RequestHandler } from "./$types";
import { r2PublicKeySchema } from "#lib/schemas/common.js";
import { requireStaff } from "#lib/server/authz.js";
import { registerMediaAssetRecord, requestPublicImageUpload } from "#lib/server/services/media.js";
import { ALLOWED_PUBLIC_IMAGE_MIMES, MAX_PUBLIC_IMAGE_BYTES } from "#lib/server/storage/r2.js";

const confirmMediaSchema = z.object({
  r2Key: r2PublicKeySchema,
  originalFilename: z.string().trim().min(1).max(255),
  mimeType: z.enum(ALLOWED_PUBLIC_IMAGE_MIMES),
  sizeBytes: z.number().int().min(1).max(MAX_PUBLIC_IMAGE_BYTES),
  altText: z.string().trim().max(200).optional()
});

export const POST: RequestHandler = async ({ locals, request }) => {
  requireStaff(locals);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    error(400, "Invalid JSON payload");
  }

  try {
    const result = requestPublicImageUpload(locals, body);
    return json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      error(400, err.issues[0]?.message ?? "Invalid upload request");
    }
    throw err;
  }
};

export const PUT: RequestHandler = async ({ locals, request }) => {
  const actor = requireStaff(locals);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    error(400, "Invalid JSON payload");
  }

  const parsed = confirmMediaSchema.safeParse(body);
  if (!parsed.success) {
    error(400, parsed.error.issues[0]?.message ?? "Invalid media record");
  }

  await registerMediaAssetRecord({
    ...parsed.data,
    bucket: "public",
    uploadedByUserId: actor.id
  });

  return json({ ok: true });
};
