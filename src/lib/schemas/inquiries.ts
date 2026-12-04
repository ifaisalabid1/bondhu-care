import * as z from "zod";
import { optionalTrimmedString, optionalUuidSchema } from "./common.js";

export const INQUIRY_STATUSES = [
  "new",
  "contacted",
  "reports_reviewed",
  "shared_with_hospital",
  "consultation_scheduled",
  "admitted",
  "completed",
  "closed"
] as const;

export const PATIENT_ORIGINS = ["indian", "international"] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];
export type PatientOrigin = (typeof PATIENT_ORIGINS)[number];

export const publicInquiryInputSchema = z.object({
  patientName: z.string().trim().min(2, "Please enter the patient's full name").max(120),
  email: z.email("Please enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(30)
    .regex(/^[+\d\s()-]{7,30}$/, "Phone number contains invalid characters"),
  whatsappNumber: optionalTrimmedString(30),
  country: z.string().trim().min(2, "Please select or enter your country").max(100),
  patientOrigin: z.enum(PATIENT_ORIGINS),
  preferredCityId: optionalUuidSchema,
  preferredHospitalId: optionalUuidSchema,
  preferredDoctorId: optionalUuidSchema,
  preferredSpecialtyId: optionalUuidSchema,
  preferredTreatmentId: optionalUuidSchema,
  message: z
    .string()
    .trim()
    .min(10, "Please describe the patient's condition or treatment needed")
    .max(4000),
  sourcePage: optionalTrimmedString(300),
  utmSource: optionalTrimmedString(100),
  utmMedium: optionalTrimmedString(100),
  utmCampaign: optionalTrimmedString(100),
  consentAccepted: z.literal(true, {
    error: "Please confirm consent to process medical inquiry details."
  }),
  website: z.string().max(200).optional().default(""),
  turnstileToken: z.string().max(2048).optional().default("")
});

export const inquiryStatusUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES),
  note: optionalTrimmedString(2000)
});

export const inquiryAssignSchema = z.object({
  assignedToUserId: z
    .union([z.string().trim().min(1).max(128), z.literal("")])
    .nullish()
    .transform((value) => (value && value.length > 0 ? value : null))
});

export const inquiryNoteInputSchema = z.object({
  note: z.string().trim().min(2, "Note cannot be empty").max(2000)
});

export const inquiryListFilterSchema = z.object({
  status: z.enum(["all", ...INQUIRY_STATUSES]).default("all"),
  origin: z.enum(["all", ...PATIENT_ORIGINS]).default("all"),
  q: z.string().trim().max(120).default(""),
  page: z.coerce.number().int().min(1).default(1)
});

export type PublicInquiryInput = z.infer<typeof publicInquiryInputSchema>;
export type InquiryStatusUpdateInput = z.infer<typeof inquiryStatusUpdateSchema>;
export type InquiryListFilter = z.infer<typeof inquiryListFilterSchema>;
