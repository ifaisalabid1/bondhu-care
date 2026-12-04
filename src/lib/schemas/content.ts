import * as z from "zod";
import {
  optionalR2PublicKeySchema,
  optionalUuidSchema,
  richContentInputSchema,
  seoFieldsSchema,
  slugSchema,
  tipTapDocSchema
} from "./common.js";

export const ARTICLE_STATUSES = ["draft", "published"] as const;
export const FAQ_ENTITY_TYPES = [
  "global",
  "city",
  "specialty",
  "treatment",
  "hospital",
  "doctor"
] as const;

export const articleInputSchema = z
  .object({
    specialtyId: optionalUuidSchema,
    treatmentId: optionalUuidSchema,
    title: z.string().trim().min(3).max(200),
    slug: slugSchema,
    excerpt: z.string().trim().max(500).default(""),
    coverImageKey: optionalR2PublicKeySchema,
    status: z.enum(ARTICLE_STATUSES).default("draft")
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const faqInputSchema = z
  .object({
    entityType: z.enum(FAQ_ENTITY_TYPES),
    entityId: optionalUuidSchema,
    question: z.string().trim().min(5).max(300),
    answerJson: tipTapDocSchema.nullable().default(null),
    answerHtml: z.string().max(50_000).default(""),
    displayOrder: z.coerce.number().int().min(0).max(10_000).default(0),
    isPublished: z.boolean().default(true)
  })
  .refine((data) => data.entityType === "global" || data.entityId !== null, {
    message: "Select the target record for non-global FAQs",
    path: ["entityId"]
  });

export const testimonialInputSchema = z.object({
  patientName: z.string().trim().min(2).max(120),
  patientCountry: z.string().trim().min(2).max(100),
  hospitalId: optionalUuidSchema,
  doctorId: optionalUuidSchema,
  treatmentId: optionalUuidSchema,
  quote: z.string().trim().min(10).max(600),
  storyJson: tipTapDocSchema.nullable().default(null),
  storyHtml: z.string().max(100_000).default(""),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false)
});

export type ArticleInput = z.infer<typeof articleInputSchema>;
export type FaqInput = z.infer<typeof faqInputSchema>;
export type TestimonialInput = z.infer<typeof testimonialInputSchema>;
