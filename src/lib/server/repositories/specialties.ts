import { and, asc, count, eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  cities,
  doctors,
  doctorSpecialties,
  faqs,
  hospitals,
  hospitalSpecialties,
  specialties,
  treatments,
  type TipTapDoc
} from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface SpecialtyWriteRecord {
  name: string;
  slug: string;
  shortDescription: string;
  contentJson: TipTapDoc | null;
  contentHtml: string;
  contentText: string;
  iconName: string | null;
  heroImageKey: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
}

export async function findAllSpecialtiesAdmin() {
  return db
    .select({
      id: specialties.id,
      name: specialties.name,
      slug: specialties.slug,
      displayOrder: specialties.displayOrder,
      isFeatured: specialties.isFeatured,
      isPublished: specialties.isPublished,
      updatedAt: specialties.updatedAt,
      treatmentCount: count(treatments.id)
    })
    .from(specialties)
    .leftJoin(treatments, eq(treatments.specialtyId, specialties.id))
    .groupBy(specialties.id)
    .orderBy(asc(specialties.displayOrder), asc(specialties.name));
}

export async function findSpecialtyOptions() {
  return db
    .select({ id: specialties.id, name: specialties.name, slug: specialties.slug })
    .from(specialties)
    .orderBy(asc(specialties.displayOrder), asc(specialties.name));
}

export async function findSpecialtyById(id: string, exec: DbExecutor = db) {
  return exec.query.specialties.findFirst({ where: eq(specialties.id, id) });
}

export async function findPublishedSpecialties(options: { featuredOnly?: boolean } = {}) {
  const whereClause = options.featuredOnly
    ? and(eq(specialties.isPublished, true), eq(specialties.isFeatured, true))
    : eq(specialties.isPublished, true);

  return db
    .select({
      id: specialties.id,
      name: specialties.name,
      slug: specialties.slug,
      shortDescription: specialties.shortDescription,
      iconName: specialties.iconName,
      heroImageKey: specialties.heroImageKey,
      isFeatured: specialties.isFeatured
    })
    .from(specialties)
    .where(whereClause)
    .orderBy(asc(specialties.displayOrder), asc(specialties.name));
}

export async function findPublishedSpecialtyDetailBySlug(slug: string) {
  const specialty = await db.query.specialties.findFirst({
    where: and(eq(specialties.slug, slug), eq(specialties.isPublished, true))
  });
  if (!specialty) return null;

  const [specTreatments, specHospitals, specDoctors, specFaqs] = await Promise.all([
    db
      .select({
        id: treatments.id,
        name: treatments.name,
        slug: treatments.slug,
        shortDescription: treatments.shortDescription,
        typicalHospitalStay: treatments.typicalHospitalStay,
        typicalRecoveryTime: treatments.typicalRecoveryTime
      })
      .from(treatments)
      .where(and(eq(treatments.specialtyId, specialty.id), eq(treatments.isPublished, true)))
      .orderBy(asc(treatments.name)),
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
      .from(hospitalSpecialties)
      .innerJoin(hospitals, eq(hospitalSpecialties.hospitalId, hospitals.id))
      .innerJoin(cities, eq(hospitals.cityId, cities.id))
      .where(
        and(eq(hospitalSpecialties.specialtyId, specialty.id), eq(hospitals.isPublished, true))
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
      .from(doctorSpecialties)
      .innerJoin(doctors, eq(doctorSpecialties.doctorId, doctors.id))
      .where(and(eq(doctorSpecialties.specialtyId, specialty.id), eq(doctors.isPublished, true)))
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
          eq(faqs.entityType, "specialty"),
          eq(faqs.entityId, specialty.id),
          eq(faqs.isPublished, true)
        )
      )
      .orderBy(asc(faqs.displayOrder))
  ]);

  return {
    specialty,
    treatments: specTreatments,
    hospitals: specHospitals,
    doctors: specDoctors,
    faqs: specFaqs
  };
}

export async function findPublishedSpecialtySlugs() {
  return db
    .select({ slug: specialties.slug, updatedAt: specialties.updatedAt })
    .from(specialties)
    .where(eq(specialties.isPublished, true));
}

export async function insertSpecialty(data: SpecialtyWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(specialties).values(data).returning();
  return created;
}

export async function updateSpecialtyById(
  id: string,
  data: SpecialtyWriteRecord,
  exec: DbExecutor = db
) {
  const [updated] = await exec
    .update(specialties)
    .set(data)
    .where(eq(specialties.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteSpecialtyById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(specialties)
    .where(eq(specialties.id, id))
    .returning({ id: specialties.id });
  return deleted ?? null;
}
