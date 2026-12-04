import * as z from "zod";
import {
  galleryImageSchema,
  optionalR2PublicKeySchema,
  optionalTrimmedString,
  optionalUuidSchema,
  richContentInputSchema,
  seoFieldsSchema,
  slugSchema
} from "./common.js";

export const ACCREDITATION_OPTIONS = ["NABH", "JCI", "NABL", "ISO 9001"] as const;

const optionalInt = (min: number, max: number) =>
  z
    .union([z.coerce.number().int().min(min).max(max), z.literal("")])
    .nullish()
    .transform((value) => (typeof value === "number" && !Number.isNaN(value) ? value : null));

const optionalCoord = (min: number, max: number) =>
  z
    .union([z.coerce.number().min(min).max(max), z.literal("")])
    .nullish()
    .transform((value) => (typeof value === "number" && !Number.isNaN(value) ? value : null));

export const cityInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    state: z.string().trim().min(2).max(120),
    shortDescription: z.string().trim().max(400).default(""),
    heroImageKey: optionalR2PublicKeySchema,
    displayOrder: z.coerce.number().int().min(0).max(10_000).default(0),
    isPublished: z.boolean().default(false)
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const specialtyInputSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    slug: slugSchema,
    shortDescription: z.string().trim().max(400).default(""),
    iconName: optionalTrimmedString(60),
    heroImageKey: optionalR2PublicKeySchema,
    displayOrder: z.coerce.number().int().min(0).max(10_000).default(0),
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false)
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const treatmentInputSchema = z
  .object({
    specialtyId: z.uuid("Select a valid specialty"),
    name: z.string().trim().min(2).max(160),
    slug: slugSchema,
    shortDescription: z.string().trim().max(400).default(""),
    typicalHospitalStay: optionalTrimmedString(120),
    typicalRecoveryTime: optionalTrimmedString(120),
    heroImageKey: optionalR2PublicKeySchema,
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false)
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const hospitalInputSchema = z
  .object({
    cityId: z.uuid("Select a valid city"),
    name: z.string().trim().min(2).max(200),
    slug: slugSchema,
    tagline: z.string().trim().max(240).default(""),
    address: z.string().trim().max(400).default(""),
    pincode: optionalTrimmedString(20),
    latitude: optionalCoord(-90, 90),
    longitude: optionalCoord(-180, 180),
    establishedYear: optionalInt(1800, 2100),
    bedCount: optionalInt(1, 20_000),
    icuBedCount: optionalInt(0, 5_000),
    accreditations: z.array(z.string().trim().min(1).max(40)).max(15).default([]),
    airportDistanceKm: optionalInt(0, 500),
    logoKey: optionalR2PublicKeySchema,
    heroImageKey: optionalR2PublicKeySchema,
    galleryKeys: z.array(galleryImageSchema).max(20).default([]),
    specialtyIds: z.array(z.uuid()).default([]),
    treatmentIds: z.array(z.uuid()).default([]),
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false)
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const doctorInputSchema = z
  .object({
    primaryHospitalId: optionalUuidSchema,
    name: z.string().trim().min(2).max(180),
    slug: slugSchema,
    designation: z.string().trim().max(180).default(""),
    qualifications: z.string().trim().max(300).default(""),
    experienceYears: optionalInt(0, 80),
    languagesSpoken: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
    photoKey: optionalR2PublicKeySchema,
    hospitalIds: z.array(z.uuid()).default([]),
    specialtyIds: z.array(z.uuid()).default([]),
    treatmentIds: z.array(z.uuid()).default([]),
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false)
  })
  .extend(richContentInputSchema.shape)
  .extend(seoFieldsSchema.shape);

export const hospitalFilterSchema = z.object({
  city: z.string().trim().optional(),
  specialty: z.string().trim().optional(),
  accreditation: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1)
});

export const doctorFilterSchema = z.object({
  city: z.string().trim().optional(),
  specialty: z.string().trim().optional(),
  hospital: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1)
});

export type CityInput = z.infer<typeof cityInputSchema>;
export type SpecialtyInput = z.infer<typeof specialtyInputSchema>;
export type TreatmentInput = z.infer<typeof treatmentInputSchema>;
export type HospitalInput = z.infer<typeof hospitalInputSchema>;
export type DoctorInput = z.infer<typeof doctorInputSchema>;
export type HospitalFilter = z.infer<typeof hospitalFilterSchema>;
export type DoctorFilter = z.infer<typeof doctorFilterSchema>;
