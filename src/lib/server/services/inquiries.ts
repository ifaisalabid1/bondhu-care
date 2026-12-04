import { error } from "@sveltejs/kit";
import { findPublishedCities } from "#lib/server/repositories/cities.js";
import { findPublishedDoctors } from "#lib/server/repositories/doctors.js";
import { findPublishedHospitals } from "#lib/server/repositories/hospitals.js";
import { findPublishedSpecialties } from "#lib/server/repositories/specialties.js";
import { findPublishedTreatments } from "#lib/server/repositories/treatments.js";
import { INQUIRY_NOTIFY_EMAIL } from "$app/env/private";
import { INQUIRY_STATUS_META, SITE_CONFIG } from "#lib/config/site.js";
import {
  inquiryAssignSchema,
  inquiryListFilterSchema,
  inquiryNoteInputSchema,
  inquiryStatusUpdateSchema,
  publicInquiryInputSchema
} from "#lib/schemas/inquiries.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import { logger } from "#lib/server/logger.js";
import {
  patientInquiryConfirmationEmail,
  staffNewInquiryEmail
} from "#lib/server/mail/templates.js";
import { sendMail } from "#lib/server/mail/transporter.js";
import { inquiryRateLimiter } from "#lib/server/rate-limit.js";
import {
  deleteInquiryById,
  findAssignableStaffOptions,
  findInquiriesAdmin,
  findInquiryAttachmentById,
  findInquiryAttachmentsByInquiryId,
  findInquiryById,
  findInquiryDetailAdmin,
  findInquiryEmailContext,
  getAdminDashboardOverview,
  insertInquiry,
  insertInquiryAttachments,
  insertInquiryNote,
  updateInquiryAssigneeById,
  updateInquiryStatusById
} from "#lib/server/repositories/inquiries.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import { isPgForeignKeyViolation } from "#lib/server/services/catalog-helpers.js";
import {
  ALLOWED_REPORT_MIMES,
  deleteR2Object,
  MAX_REPORT_BYTES,
  presignPrivateReportDownload,
  uploadPrivateReport,
  validateMagicBytes
} from "#lib/server/storage/r2.js";
import { verifyTurnstileToken } from "#lib/server/turnstile.js";

const MAX_ATTACHMENTS_PER_INQUIRY = 5;
const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class InquirySubmissionError extends Error {
  readonly status: 400 | 429;

  constructor(status: 400 | 429, message: string) {
    super(message);
    this.name = "InquirySubmissionError";
    this.status = status;
  }
}

export function generateInquiryReferenceCode(now = new Date()): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (const b of bytes) {
    suffix += REF_ALPHABET[b % REF_ALPHABET.length];
  }
  return `BC-${now.getUTCFullYear()}-${suffix}`;
}

interface PreparedAttachment {
  bytes: Uint8Array;
  originalFilename: string;
}

async function prepareAttachmentBuffers(files: File[]): Promise<PreparedAttachment[]> {
  const nonEmpty = files.filter((file) => file.size > 0 || file.name.trim().length > 0);
  if (nonEmpty.length === 0) return [];

  if (nonEmpty.length > MAX_ATTACHMENTS_PER_INQUIRY) {
    throw new InquirySubmissionError(
      400,
      `You can attach up to ${MAX_ATTACHMENTS_PER_INQUIRY} medical report files per inquiry.`
    );
  }

  const prepared: PreparedAttachment[] = [];
  for (const file of nonEmpty) {
    if (file.size <= 0 || file.size > MAX_REPORT_BYTES) {
      throw new InquirySubmissionError(
        400,
        `File "${file.name || "report"}" must be between 1 byte and 10 MB.`
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = validateMagicBytes(bytes, ALLOWED_REPORT_MIMES);
    if (!detected) {
      throw new InquirySubmissionError(
        400,
        `File "${file.name || "report"}" must be a valid PDF, JPG, PNG, or WebP document.`
      );
    }

    prepared.push({
      bytes,
      originalFilename: file.name || "medical-report"
    });
  }

  return prepared;
}

export async function submitPublicInquiry(params: {
  rawInput: unknown;
  files: File[];
  clientIp: string;
}) {
  const input = publicInquiryInputSchema.parse(params.rawInput);

  // Silent honeypot trip: appear successful without storing or mailing spam.
  if (input.website.trim().length > 0) {
    logger.info({ clientIp: params.clientIp }, "public inquiry honeypot triggered");
    return {
      referenceCode: generateInquiryReferenceCode(),
      attachmentCount: 0,
      spamIgnored: true
    };
  }

  const rate = inquiryRateLimiter.check(params.clientIp);
  if (!rate.allowed) {
    throw new InquirySubmissionError(
      429,
      `Too many requests from your connection. Please wait ${rate.retryAfterSeconds} seconds or reach us via WhatsApp.`
    );
  }

  const turnstileOk = await verifyTurnstileToken(input.turnstileToken, params.clientIp);
  if (!turnstileOk) {
    throw new InquirySubmissionError(
      400,
      "Security verification failed. Please complete the check and try again."
    );
  }

  const preparedFiles = await prepareAttachmentBuffers(params.files);
  const referenceCode = generateInquiryReferenceCode();
  const uploadedR2Keys: string[] = [];

  let createdInquiry: Awaited<ReturnType<typeof insertInquiry>>;

  try {
    createdInquiry = await db.transaction(async (tx) => {
      const created = await insertInquiry(
        {
          referenceCode,
          patientName: input.patientName,
          email: input.email,
          phone: input.phone,
          whatsappNumber: input.whatsappNumber,
          country: input.country,
          patientOrigin: input.patientOrigin,
          preferredCityId: input.preferredCityId,
          preferredHospitalId: input.preferredHospitalId,
          preferredDoctorId: input.preferredDoctorId,
          preferredSpecialtyId: input.preferredSpecialtyId,
          preferredTreatmentId: input.preferredTreatmentId,
          message: input.message,
          sourcePage: input.sourcePage,
          utmSource: input.utmSource,
          utmMedium: input.utmMedium,
          utmCampaign: input.utmCampaign,
          consentAcceptedAt: new Date(),
          consentVersion: SITE_CONFIG.consentVersion
        },
        tx
      );

      if (preparedFiles.length > 0) {
        const uploadedRecords = [];
        for (const item of preparedFiles) {
          const uploaded = await uploadPrivateReport({
            inquiryId: created.id,
            bytes: item.bytes,
            originalFilename: item.originalFilename
          });
          uploadedR2Keys.push(uploaded.r2Key);
          uploadedRecords.push({
            inquiryId: created.id,
            r2Key: uploaded.r2Key,
            originalFilename: item.originalFilename,
            mimeType: uploaded.mimeType,
            sizeBytes: uploaded.sizeBytes
          });
        }
        await insertInquiryAttachments(uploadedRecords, tx);
      }

      await recordAuditLog(
        {
          action: "inquiry.create",
          entityType: "inquiry",
          entityId: created.id,
          metadata: {
            referenceCode,
            patientOrigin: input.patientOrigin,
            attachmentCount: preparedFiles.length
          },
          ipAddress: params.clientIp
        },
        tx
      );

      return created;
    });
  } catch (err) {
    if (uploadedR2Keys.length > 0) {
      await Promise.allSettled(uploadedR2Keys.map((key) => deleteR2Object("private", key)));
    }
    if (isPgForeignKeyViolation(err)) {
      throw new InquirySubmissionError(
        400,
        "One of the selected hospital, doctor, or treatment options is no longer available."
      );
    }
    throw err;
  }

  // Non-blocking notifications: failures are logged but never fail a persisted patient inquiry.
  const context = await findInquiryEmailContext(createdInquiry.id).catch(() => null);
  const staffMail = staffNewInquiryEmail({
    inquiryId: createdInquiry.id,
    referenceCode: createdInquiry.referenceCode,
    patientName: createdInquiry.patientName,
    email: createdInquiry.email,
    phone: createdInquiry.phone,
    whatsappNumber: createdInquiry.whatsappNumber,
    country: createdInquiry.country,
    patientOrigin: createdInquiry.patientOrigin,
    preferredHospitalName: context?.preferredHospitalName ?? null,
    preferredDoctorName: context?.preferredDoctorName ?? null,
    preferredTreatmentName: context?.preferredTreatmentName ?? null,
    message: createdInquiry.message,
    attachmentCount: preparedFiles.length
  });
  const patientMail = patientInquiryConfirmationEmail({
    referenceCode: createdInquiry.referenceCode,
    patientName: createdInquiry.patientName,
    patientOrigin: createdInquiry.patientOrigin,
    preferredHospitalName: context?.preferredHospitalName ?? null,
    preferredTreatmentName: context?.preferredTreatmentName ?? null
  });

  const emailResults = await Promise.allSettled([
    sendMail({
      to: INQUIRY_NOTIFY_EMAIL,
      replyTo: createdInquiry.email,
      ...staffMail
    }),
    sendMail({
      to: createdInquiry.email,
      ...patientMail
    })
  ]);

  for (const result of emailResults) {
    if (result.status === "rejected") {
      logger.error(
        { err: result.reason, inquiryId: createdInquiry.id, referenceCode },
        "inquiry notification email failed"
      );
    }
  }

  return {
    referenceCode: createdInquiry.referenceCode,
    attachmentCount: preparedFiles.length,
    spamIgnored: false
  };
}

export function listInquiriesAdmin(
  locals: App.Locals,
  rawFilters: { status?: unknown; origin?: unknown; q?: unknown; page?: unknown } = {}
) {
  requireStaff(locals);
  const filters = inquiryListFilterSchema.parse({
    status: rawFilters.status || "all",
    origin: rawFilters.origin || "all",
    q: rawFilters.q || "",
    page: rawFilters.page || 1
  });

  return findInquiriesAdmin({
    ...filters,
    pageSize: SITE_CONFIG.adminPageSize
  });
}

export async function getInquiryDetailAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const [inquiry, staffOptions] = await Promise.all([
    findInquiryDetailAdmin(id),
    findAssignableStaffOptions()
  ]);
  if (!inquiry) error(404, "Inquiry not found");
  return { inquiry, staffOptions };
}

export async function updateInquiryStatus(
  locals: App.Locals,
  id: string,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireStaff(locals);
  const input = inquiryStatusUpdateSchema.parse(rawInput);

  return db.transaction(async (tx) => {
    const existing = await findInquiryById(id, tx);
    if (!existing) error(404, "Inquiry not found");

    const updated = await updateInquiryStatusById(id, input.status, tx);
    if (!updated) error(404, "Inquiry not found");

    const statusLabel = INQUIRY_STATUS_META[input.status].label;
    const noteBody = input.note || `Status changed to ${statusLabel}`;

    await insertInquiryNote(
      {
        inquiryId: id,
        authorUserId: actor.id,
        note: noteBody,
        statusFrom: existing.status,
        statusTo: input.status
      },
      tx
    );

    if (existing.status !== input.status) {
      await recordAuditLog(
        {
          actorUserId: actor.id,
          action: "inquiry.status_change",
          entityType: "inquiry",
          entityId: id,
          metadata: {
            referenceCode: existing.referenceCode,
            from: existing.status,
            to: input.status
          },
          ipAddress: ipAddress ?? null
        },
        tx
      );
    }

    return updated;
  });
}

export async function assignInquiry(
  locals: App.Locals,
  id: string,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireStaff(locals);
  const input = inquiryAssignSchema.parse(rawInput);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findInquiryById(id, tx);
      if (!existing) error(404, "Inquiry not found");

      const updated = await updateInquiryAssigneeById(id, input.assignedToUserId, tx);
      if (!updated) error(404, "Inquiry not found");

      if (existing.assignedToUserId !== updated.assignedToUserId) {
        await recordAuditLog(
          {
            actorUserId: actor.id,
            action: "inquiry.assign",
            entityType: "inquiry",
            entityId: id,
            metadata: {
              referenceCode: existing.referenceCode,
              fromUserId: existing.assignedToUserId,
              toUserId: updated.assignedToUserId
            },
            ipAddress: ipAddress ?? null
          },
          tx
        );
      }

      return updated;
    });
  } catch (err) {
    if (isPgForeignKeyViolation(err)) {
      error(400, "Selected staff coordinator does not exist.");
    }
    throw err;
  }
}

export async function addInquiryNote(locals: App.Locals, id: string, rawInput: unknown) {
  const actor = requireStaff(locals);
  const input = inquiryNoteInputSchema.parse(rawInput);

  const existing = await findInquiryById(id);
  if (!existing) error(404, "Inquiry not found");

  return insertInquiryNote({
    inquiryId: id,
    authorUserId: actor.id,
    note: input.note
  });
}

export async function getInquiryAttachmentDownloadUrl(
  locals: App.Locals,
  inquiryId: string,
  attachmentId: string,
  ipAddress?: string | null
): Promise<string> {
  const actor = requireStaff(locals);
  const attachment = await findInquiryAttachmentById(attachmentId, inquiryId);
  if (!attachment) error(404, "Medical report attachment not found");

  await recordAuditLog({
    actorUserId: actor.id,
    action: "inquiry.report_download",
    entityType: "inquiry_attachment",
    entityId: attachment.id,
    metadata: {
      inquiryId: attachment.inquiryId,
      referenceCode: attachment.inquiry.referenceCode,
      originalFilename: attachment.originalFilename
    },
    ipAddress: ipAddress ?? null
  });

  return presignPrivateReportDownload(attachment.r2Key, attachment.originalFilename);
}

export async function deleteInquiry(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  const attachmentKeys = await db.transaction(async (tx) => {
    const attachments = await findInquiryAttachmentsByInquiryId(id, tx);
    const deleted = await deleteInquiryById(id, tx);
    if (!deleted) error(404, "Inquiry not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "inquiry.delete",
        entityType: "inquiry",
        entityId: id,
        metadata: {
          referenceCode: deleted.referenceCode,
          deletedAttachments: attachments.length
        },
        ipAddress: ipAddress ?? null
      },
      tx
    );

    return attachments.map((item) => item.r2Key);
  });

  if (attachmentKeys.length > 0) {
    const results = await Promise.allSettled(
      attachmentKeys.map((r2Key) => deleteR2Object("private", r2Key))
    );
    for (const result of results) {
      if (result.status === "rejected") {
        logger.warn({ err: result.reason, inquiryId: id }, "failed to delete R2 report object");
      }
    }
  }
}

export function getDashboardStats(locals: App.Locals) {
  requireStaff(locals);
  return getAdminDashboardOverview();
}

export async function listPublicInquiryFormOptions() {
  const [cities, specialties, treatmentsPage, hospitalsPage, doctorsPage] = await Promise.all([
    findPublishedCities(),
    findPublishedSpecialties(),
    findPublishedTreatments({ page: 1, pageSize: 100 }),
    findPublishedHospitals({ page: 1, pageSize: 100 }),
    findPublishedDoctors({ page: 1, pageSize: 100 })
  ]);

  return {
    cities,
    specialties,
    treatments: treatmentsPage.items,
    hospitals: hospitalsPage.items,
    doctors: doctorsPage.items
  };
}
