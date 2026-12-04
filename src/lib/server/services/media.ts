import { presignUploadInputSchema } from "#lib/schemas/common.js";
import { requireStaff } from "#lib/server/authz.js";
import { insertMediaAsset, type DbExecutor } from "#lib/server/repositories/system.js";
import { presignPublicImageUpload } from "#lib/server/storage/r2.js";

export function requestPublicImageUpload(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const parsed = presignUploadInputSchema.parse(rawInput);
  return presignPublicImageUpload(parsed);
}

export async function registerMediaAssetRecord(
  input: {
    r2Key: string;
    bucket: "public" | "private";
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
    altText?: string;
    uploadedByUserId?: string | null;
  },
  exec?: DbExecutor
): Promise<void> {
  await insertMediaAsset(input, exec);
}
