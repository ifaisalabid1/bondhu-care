import { and, count, desc, eq, ilike, isNull, ne, or, sql } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  articles,
  cities,
  doctors,
  hospitals,
  inquiries,
  inquiryAttachments,
  inquiryNotes,
  specialties,
  testimonials,
  treatments,
  user
} from "#lib/server/db/schema/index.js";
import type { InquiryStatus, PatientOrigin } from "#lib/schemas/inquiries.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface InquiryWriteRecord {
  referenceCode: string;
  patientName: string;
  email: string;
  phone: string;
  whatsappNumber: string | null;
  country: string;
  patientOrigin: PatientOrigin;
  preferredCityId: string | null;
  preferredHospitalId: string | null;
  preferredDoctorId: string | null;
  preferredSpecialtyId: string | null;
  preferredTreatmentId: string | null;
  message: string;
  sourcePage: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  consentAcceptedAt: Date;
  consentVersion: string;
}

export interface InquiryAttachmentWriteRecord {
  inquiryId: string;
  r2Key: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
}

export interface InquiryNoteWriteRecord {
  inquiryId: string;
  authorUserId: string;
  note: string;
  statusFrom?: InquiryStatus | null;
  statusTo?: InquiryStatus | null;
}

export async function findInquiriesAdmin(filters: {
  status: "all" | InquiryStatus;
  origin: "all" | PatientOrigin;
  q: string;
  page: number;
  pageSize: number;
}) {
  const conditions = [];

  if (filters.status !== "all") {
    conditions.push(eq(inquiries.status, filters.status));
  }
  if (filters.origin !== "all") {
    conditions.push(eq(inquiries.patientOrigin, filters.origin));
  }
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    conditions.push(
      or(
        ilike(inquiries.referenceCode, pattern),
        ilike(inquiries.patientName, pattern),
        ilike(inquiries.email, pattern),
        ilike(inquiries.phone, pattern),
        ilike(inquiries.country, pattern)
      )
    );
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (filters.page - 1) * filters.pageSize;

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: inquiries.id,
        referenceCode: inquiries.referenceCode,
        patientName: inquiries.patientName,
        email: inquiries.email,
        phone: inquiries.phone,
        country: inquiries.country,
        patientOrigin: inquiries.patientOrigin,
        status: inquiries.status,
        assignedToUserId: inquiries.assignedToUserId,
        assignedToName: user.name,
        preferredHospitalName: hospitals.name,
        preferredTreatmentName: treatments.name,
        createdAt: inquiries.createdAt,
        updatedAt: inquiries.updatedAt,
        attachmentCount: sql<number>`(
          select count(*)::int from ${inquiryAttachments}
          where ${inquiryAttachments.inquiryId} = ${inquiries.id}
        )`
      })
      .from(inquiries)
      .leftJoin(user, eq(inquiries.assignedToUserId, user.id))
      .leftJoin(hospitals, eq(inquiries.preferredHospitalId, hospitals.id))
      .leftJoin(treatments, eq(inquiries.preferredTreatmentId, treatments.id))
      .where(whereClause)
      .orderBy(desc(inquiries.createdAt))
      .limit(filters.pageSize)
      .offset(offset),
    db.select({ total: count() }).from(inquiries).where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: filters.page,
    pageSize: filters.pageSize
  };
}

export async function findInquiryById(id: string, exec: DbExecutor = db) {
  return exec.query.inquiries.findFirst({ where: eq(inquiries.id, id) });
}

export async function findInquiryDetailAdmin(id: string) {
  return db.query.inquiries.findFirst({
    where: eq(inquiries.id, id),
    with: {
      preferredCity: { columns: { id: true, name: true, slug: true } },
      preferredHospital: { columns: { id: true, name: true, slug: true } },
      preferredDoctor: { columns: { id: true, name: true, slug: true } },
      preferredSpecialty: { columns: { id: true, name: true, slug: true } },
      preferredTreatment: { columns: { id: true, name: true, slug: true } },
      assignedTo: { columns: { id: true, name: true, email: true, role: true } },
      attachments: {
        orderBy: [desc(inquiryAttachments.uploadedAt)]
      },
      notes: {
        with: {
          author: { columns: { id: true, name: true, role: true } }
        },
        orderBy: [desc(inquiryNotes.createdAt)]
      }
    }
  });
}

export async function findInquiryEmailContext(id: string) {
  const rows = await db
    .select({
      preferredHospitalName: hospitals.name,
      preferredDoctorName: doctors.name,
      preferredTreatmentName: treatments.name
    })
    .from(inquiries)
    .leftJoin(hospitals, eq(inquiries.preferredHospitalId, hospitals.id))
    .leftJoin(doctors, eq(inquiries.preferredDoctorId, doctors.id))
    .leftJoin(treatments, eq(inquiries.preferredTreatmentId, treatments.id))
    .where(eq(inquiries.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function findInquiryAttachmentById(attachmentId: string, inquiryId?: string) {
  const whereClause = inquiryId
    ? and(eq(inquiryAttachments.id, attachmentId), eq(inquiryAttachments.inquiryId, inquiryId))
    : eq(inquiryAttachments.id, attachmentId);

  return db.query.inquiryAttachments.findFirst({
    where: whereClause,
    with: {
      inquiry: {
        columns: { id: true, referenceCode: true }
      }
    }
  });
}

export async function findInquiryAttachmentsByInquiryId(inquiryId: string, exec: DbExecutor = db) {
  return exec
    .select({ id: inquiryAttachments.id, r2Key: inquiryAttachments.r2Key })
    .from(inquiryAttachments)
    .where(eq(inquiryAttachments.inquiryId, inquiryId));
}

export async function findAssignableStaffOptions() {
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    })
    .from(user)
    .where(and(or(eq(user.banned, false), isNull(user.banned))))
    .orderBy(user.name);
}

export async function insertInquiry(data: InquiryWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(inquiries).values(data).returning();
  return created;
}

export async function insertInquiryAttachments(
  rows: InquiryAttachmentWriteRecord[],
  exec: DbExecutor = db
) {
  if (rows.length === 0) return [];
  return exec.insert(inquiryAttachments).values(rows).returning();
}

export async function insertInquiryNote(data: InquiryNoteWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(inquiryNotes).values(data).returning();
  return created;
}

export async function updateInquiryStatusById(
  id: string,
  status: InquiryStatus,
  exec: DbExecutor = db
) {
  const [updated] = await exec
    .update(inquiries)
    .set({ status })
    .where(eq(inquiries.id, id))
    .returning();
  return updated ?? null;
}

export async function updateInquiryAssigneeById(
  id: string,
  assignedToUserId: string | null,
  exec: DbExecutor = db
) {
  const [updated] = await exec
    .update(inquiries)
    .set({ assignedToUserId })
    .where(eq(inquiries.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteInquiryById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(inquiries)
    .where(eq(inquiries.id, id))
    .returning({ id: inquiries.id, referenceCode: inquiries.referenceCode });
  return deleted ?? null;
}

export async function getAdminDashboardOverview() {
  const [
    totalInquiriesRows,
    newInquiriesRows,
    activeInquiriesRows,
    completedInquiriesRows,
    recentInquiries,
    citiesCountRows,
    specialtiesCountRows,
    treatmentsCountRows,
    hospitalsCountRows,
    doctorsCountRows,
    articlesCountRows,
    testimonialsCountRows
  ] = await Promise.all([
    db.select({ total: count() }).from(inquiries),
    db.select({ total: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db
      .select({ total: count() })
      .from(inquiries)
      .where(and(ne(inquiries.status, "completed"), ne(inquiries.status, "closed"))),
    db.select({ total: count() }).from(inquiries).where(eq(inquiries.status, "completed")),
    db
      .select({
        id: inquiries.id,
        referenceCode: inquiries.referenceCode,
        patientName: inquiries.patientName,
        country: inquiries.country,
        patientOrigin: inquiries.patientOrigin,
        status: inquiries.status,
        createdAt: inquiries.createdAt
      })
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt))
      .limit(6),
    db.select({ total: count() }).from(cities).where(eq(cities.isPublished, true)),
    db.select({ total: count() }).from(specialties).where(eq(specialties.isPublished, true)),
    db.select({ total: count() }).from(treatments).where(eq(treatments.isPublished, true)),
    db.select({ total: count() }).from(hospitals).where(eq(hospitals.isPublished, true)),
    db.select({ total: count() }).from(doctors).where(eq(doctors.isPublished, true)),
    db.select({ total: count() }).from(articles).where(eq(articles.status, "published")),
    db.select({ total: count() }).from(testimonials).where(eq(testimonials.isPublished, true))
  ]);

  return {
    inquiries: {
      total: Number(totalInquiriesRows[0]?.total ?? 0),
      new: Number(newInquiriesRows[0]?.total ?? 0),
      active: Number(activeInquiriesRows[0]?.total ?? 0),
      completed: Number(completedInquiriesRows[0]?.total ?? 0)
    },
    recentInquiries,
    publishedCatalog: {
      cities: Number(citiesCountRows[0]?.total ?? 0),
      specialties: Number(specialtiesCountRows[0]?.total ?? 0),
      treatments: Number(treatmentsCountRows[0]?.total ?? 0),
      hospitals: Number(hospitalsCountRows[0]?.total ?? 0),
      doctors: Number(doctorsCountRows[0]?.total ?? 0),
      articles: Number(articlesCountRows[0]?.total ?? 0),
      testimonials: Number(testimonialsCountRows[0]?.total ?? 0)
    }
  };
}
