import { relations } from "drizzle-orm";
import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { cities, doctors, hospitals, specialties, treatments } from "./catalog";
import { timestamps, uuidv7Id } from "./custom-types";

export const inquiryStatusEnum = pgEnum("inquiry_status", [
  "new",
  "contacted",
  "reports_reviewed",
  "shared_with_hospital",
  "consultation_scheduled",
  "admitted",
  "completed",
  "closed"
]);

export const patientOriginEnum = pgEnum("patient_origin", ["indian", "international"]);

export const inquiries = pgTable(
  "inquiries",
  {
    id: uuidv7Id(),
    referenceCode: text("reference_code").notNull().unique(),
    patientName: text("patient_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    whatsappNumber: text("whatsapp_number"),
    country: text("country").notNull(),
    patientOrigin: patientOriginEnum("patient_origin").notNull(),
    preferredCityId: uuid("preferred_city_id").references(() => cities.id, {
      onDelete: "set null"
    }),
    preferredHospitalId: uuid("preferred_hospital_id").references(() => hospitals.id, {
      onDelete: "set null"
    }),
    preferredDoctorId: uuid("preferred_doctor_id").references(() => doctors.id, {
      onDelete: "set null"
    }),
    preferredSpecialtyId: uuid("preferred_specialty_id").references(() => specialties.id, {
      onDelete: "set null"
    }),
    preferredTreatmentId: uuid("preferred_treatment_id").references(() => treatments.id, {
      onDelete: "set null"
    }),
    message: text("message").notNull(),
    sourcePage: text("source_page"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    consentAcceptedAt: timestamp("consent_accepted_at", { withTimezone: true }).notNull(),
    consentVersion: text("consent_version").notNull(),
    status: inquiryStatusEnum("status").notNull().default("new"),
    assignedToUserId: text("assigned_to_user_id").references(() => user.id, {
      onDelete: "set null"
    }),
    ...timestamps()
  },
  (t) => [
    index("inquiries_status_created_idx").on(t.status, t.createdAt),
    index("inquiries_assigned_status_idx").on(t.assignedToUserId, t.status)
  ]
);

export const inquiryAttachments = pgTable(
  "inquiry_attachments",
  {
    id: uuidv7Id(),
    inquiryId: uuid("inquiry_id")
      .notNull()
      .references(() => inquiries.id, { onDelete: "cascade" }),
    r2Key: text("r2_key").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    uploadedAt: timestamp("uploaded_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("inquiry_attachments_inquiry_idx").on(t.inquiryId)]
);

export const inquiryNotes = pgTable(
  "inquiry_notes",
  {
    id: uuidv7Id(),
    inquiryId: uuid("inquiry_id")
      .notNull()
      .references(() => inquiries.id, { onDelete: "cascade" }),
    authorUserId: text("author_user_id").references(() => user.id, { onDelete: "set null" }),
    note: text("note").notNull(),
    statusFrom: inquiryStatusEnum("status_from"),
    statusTo: inquiryStatusEnum("status_to"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("inquiry_notes_inquiry_created_idx").on(t.inquiryId, t.createdAt)]
);

export const inquiriesRelations = relations(inquiries, ({ one, many }) => ({
  preferredCity: one(cities, {
    fields: [inquiries.preferredCityId],
    references: [cities.id]
  }),
  preferredHospital: one(hospitals, {
    fields: [inquiries.preferredHospitalId],
    references: [hospitals.id]
  }),
  preferredDoctor: one(doctors, {
    fields: [inquiries.preferredDoctorId],
    references: [doctors.id]
  }),
  preferredSpecialty: one(specialties, {
    fields: [inquiries.preferredSpecialtyId],
    references: [specialties.id]
  }),
  preferredTreatment: one(treatments, {
    fields: [inquiries.preferredTreatmentId],
    references: [treatments.id]
  }),
  assignedTo: one(user, {
    fields: [inquiries.assignedToUserId],
    references: [user.id]
  }),
  attachments: many(inquiryAttachments),
  notes: many(inquiryNotes)
}));

export const inquiryAttachmentsRelations = relations(inquiryAttachments, ({ one }) => ({
  inquiry: one(inquiries, {
    fields: [inquiryAttachments.inquiryId],
    references: [inquiries.id]
  })
}));

export const inquiryNotesRelations = relations(inquiryNotes, ({ one }) => ({
  inquiry: one(inquiries, {
    fields: [inquiryNotes.inquiryId],
    references: [inquiries.id]
  }),
  author: one(user, {
    fields: [inquiryNotes.authorUserId],
    references: [user.id]
  })
}));
