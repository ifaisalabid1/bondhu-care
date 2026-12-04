import { and, asc, count, desc, eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  articles,
  cities,
  doctors,
  doctorTreatments,
  faqs,
  hospitals,
  hospitalTreatments,
  specialties,
  treatments,
  type TipTapDoc
} from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface TreatmentWriteRecord {
  specialtyId: string;
  name: string;
  slug: string;
  shortDescription: string;
  contentJson: TipTapDoc | null;
  contentHtml: string;
  contentText: string;
  typicalHospitalStay: string | null;
  typicalRecoveryTime: string | null;
  heroImageKey: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
  isPublished: boolean;
}

export async function findAllTreatmentsAdmin() {
  return db
    .select({
      id: treatments.id,
      name: treatments.name,
      slug: treatments.slug,
      specialtyId: treatments.specialtyId,
      specialtyName: specialties.name,
      isFeatured: treatments.isFeatured,
      isPublished: treatments.isPublished,
      updatedAt: treatments.updatedAt
    })
    .from(treatments)
    .innerJoin(specialties, eq(treatments.specialtyId, specialties.id))
    .orderBy(asc(specialties.name), asc(treatments.name));
}

export async function findTreatmentOptions() {
  return db
    .select({
      id: treatments.id,
      name: treatments.name,
      slug: treatments.slug,
      specialtyId: treatments.specialtyId
    })
    .from(treatments)
    .orderBy(asc(treatments.name));
}

export async function findTreatmentById(id: string, exec: DbExecutor = db) {
  return exec.query.treatments.findFirst({ where: eq(treatments.id, id) });
}

export async function findPublishedTreatments(input: {
  specialtySlug?: string;
  page: number;
  pageSize: number;
}) {
  const conditions = [eq(treatments.isPublished, true)];
  if (input.specialtySlug) {
    conditions.push(eq(specialties.slug, input.specialtySlug));
  }
  const whereClause = and(...conditions);
  const offset = (input.page - 1) * input.pageSize;

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: treatments.id,
        name: treatments.name,
        slug: treatments.slug,
        shortDescription: treatments.shortDescription,
        typicalHospitalStay: treatments.typicalHospitalStay,
        typicalRecoveryTime: treatments.typicalRecoveryTime,
        heroImageKey: treatments.heroImageKey,
        specialtyName: specialties.name,
        specialtySlug: specialties.slug
      })
      .from(treatments)
      .innerJoin(specialties, eq(treatments.specialtyId, specialties.id))
      .where(whereClause)
      .orderBy(desc(treatments.isFeatured), asc(treatments.name))
      .limit(input.pageSize)
      .offset(offset),
    db
      .select({ total: count() })
      .from(treatments)
      .innerJoin(specialties, eq(treatments.specialtyId, specialties.id))
      .where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize
  };
}

export async function findPublishedTreatmentDetailBySlug(slug: string) {
  const rows = await db
    .select({
      treatment: treatments,
      specialty: {
        id: specialties.id,
        name: specialties.name,
        slug: specialties.slug
      }
    })
    .from(treatments)
    .innerJoin(specialties, eq(treatments.specialtyId, specialties.id))
    .where(and(eq(treatments.slug, slug), eq(treatments.isPublished, true)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const [treatHospitals, treatDoctors, treatFaqs, treatArticles] = await Promise.all([
    db
      .select({
        id: hospitals.id,
        name: hospitals.name,
        slug: hospitals.slug,
        tagline: hospitals.tagline,
        accreditations: hospitals.accreditations,
        heroImageKey: hospitals.heroImageKey,
        cityName: cities.name,
        citySlug: cities.slug
      })
      .from(hospitalTreatments)
      .innerJoin(hospitals, eq(hospitalTreatments.hospitalId, hospitals.id))
      .innerJoin(cities, eq(hospitals.cityId, cities.id))
      .where(
        and(eq(hospitalTreatments.treatmentId, row.treatment.id), eq(hospitals.isPublished, true))
      )
      .orderBy(asc(hospitals.name))
      .limit(12),
    db
      .select({
        id: doctors.id,
        name: doctors.name,
        slug: doctors.slug,
        designation: doctors.designation,
        experienceYears: doctors.experienceYears,
        photoKey: doctors.photoKey
      })
      .from(doctorTreatments)
      .innerJoin(doctors, eq(doctorTreatments.doctorId, doctors.id))
      .where(and(eq(doctorTreatments.treatmentId, row.treatment.id), eq(doctors.isPublished, true)))
      .orderBy(asc(doctors.name))
      .limit(12),
    db
      .select({
        id: faqs.id,
        question: faqs.question,
        answerHtml: faqs.answerHtml
      })
      .from(faqs)
      .where(
        and(
          eq(faqs.entityType, "treatment"),
          eq(faqs.entityId, row.treatment.id),
          eq(faqs.isPublished, true)
        )
      )
      .orderBy(asc(faqs.displayOrder)),
    db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        readingTimeMinutes: articles.readingTimeMinutes
      })
      .from(articles)
      .where(and(eq(articles.treatmentId, row.treatment.id), eq(articles.status, "published")))
      .orderBy(desc(articles.publishedAt))
      .limit(4)
  ]);

  return {
    treatment: row.treatment,
    specialty: row.specialty,
    hospitals: treatHospitals,
    doctors: treatDoctors,
    faqs: treatFaqs,
    articles: treatArticles
  };
}

export async function findPublishedTreatmentSlugs() {
  return db
    .select({ slug: treatments.slug, updatedAt: treatments.updatedAt })
    .from(treatments)
    .where(eq(treatments.isPublished, true));
}

export async function insertTreatment(data: TreatmentWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(treatments).values(data).returning();
  return created;
}

export async function updateTreatmentById(
  id: string,
  data: TreatmentWriteRecord,
  exec: DbExecutor = db
) {
  const [updated] = await exec
    .update(treatments)
    .set(data)
    .where(eq(treatments.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteTreatmentById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(treatments)
    .where(eq(treatments.id, id))
    .returning({ id: treatments.id });
  return deleted ?? null;
}
