import * as z from "zod";

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const R2_PUBLIC_KEY_REGEX = /^media\/[a-z0-9/_-]+\.[a-z0-9]+$/i;

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters")
  .max(120, "Slug must be at most 120 characters")
  .regex(SLUG_REGEX, "Slug must use lowercase letters, numbers, and hyphens only");

export const optionalTrimmedString = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .optional()
    .nullable()
    .transform((value) => (value && value.length > 0 ? value : null));

export const optionalUuidSchema = z
  .union([z.uuid(), z.literal("")])
  .nullish()
  .transform((value) => (value && value.length > 0 ? value : null));

export const r2PublicKeySchema = z.string().trim().regex(R2_PUBLIC_KEY_REGEX, "Invalid media key");

export const optionalR2PublicKeySchema = z
  .union([r2PublicKeySchema, z.literal("")])
  .nullish()
  .transform((value) => (value && value.length > 0 ? value : null));

export const galleryImageSchema = z.object({
  key: r2PublicKeySchema,
  alt: z.string().trim().max(200).default("")
});

export const tipTapDocSchema = z.looseObject({
  type: z.literal("doc"),
  content: z.array(z.unknown()).optional()
});

export const richContentInputSchema = z.object({
  contentJson: tipTapDocSchema.nullable().default(null),
  contentHtml: z.string().max(200_000).default("")
});

export const seoFieldsSchema = z.object({
  seoTitle: optionalTrimmedString(120),
  seoDescription: optionalTrimmedString(320)
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20)
});

export const presignUploadInputSchema = z.object({
  folder: z.enum([
    "cities",
    "specialties",
    "treatments",
    "hospitals",
    "doctors",
    "articles",
    "editor"
  ]),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  sizeBytes: z
    .number()
    .int()
    .min(1)
    .max(8 * 1024 * 1024)
});

export type TipTapDocInput = z.infer<typeof tipTapDocSchema>;
export type GalleryImageInput = z.infer<typeof galleryImageSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
