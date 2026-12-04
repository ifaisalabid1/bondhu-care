import { and, asc, count, desc, eq, exists, inArray, or, sql } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  cities,
  doctorHospitals,
  doctors,
  faqs,
  hospitalSpecialties,
  hospitalTreatments,
  hospitals,
  specialties,
  testimonials,
  treatments,
  type GalleryImage,
  type TipTapDoc
} from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface HospitalWriteRecord {
  cityId: string;
  name: string;
  slug: string;
  tagline: string;
  contentJson: TipTapDoc | null;
  contentHtml: string;
  contentText: string;
  address: string;
  pincode: string | null;
  latitude: number | null;
  longitude: number | null;
  establishedYear: number | null;
  bedCount: number | null;
  icuBedCount: number | null;
  accreditations: string[];
  airportDistanceKm: number | null;
  logoKey: string | null;
  heroImageKey: string | null;
  galleryKeys: GalleryImage[];
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
  isPublished: boolean;
}

function uniqueIds(ids: readonly string[]): string[] {
  return [...new Set(ids)];
}

async function syncHospitalRelations(
  exec: DbExecutor,
  hospitalId: string,
  relations: { specialtyIds: readonly string[]; treatmentIds: readonly string[] }
): Promise<void> {
  const specialtyIds = uniqueIds(relations.specialtyIds);
  const treatmentIds = uniqueIds(relations.treatmentIds);

  await exec.delete(hospitalSpecialties).where(eq(hospitalSpecialties.hospitalId, hospitalId));
  await exec.delete(hospitalTreatments).where(eq(hospitalTreatments.hospitalId, hospitalId));

  if (specialtyIds.length > 0) {
    await exec
      .insert(hospitalSpecialties)
      .values(specialtyIds.map((specialtyId) => ({ hospitalId, specialtyId })));
  }

  if (treatmentIds.length > 0) {
    await exec
      .insert(hospitalTreatments)
      .values(treatmentIds.map((treatmentId) => ({ hospitalId, treatmentId })));
  }
}

export async function findAllHospitalsAdmin() {
  return db
    .select({
      id: hospitals.id,
      name: hospitals.name,
      slug: hospitals.slug,
      cityName: cities.name,
      accreditations: hospitals.accreditations,
      bedCount: hospitals.bedCount,
      isFeatured: hospitals.isFeatured,
      isPublished: hospitals.isPublished,
      updatedAt: hospitals.updatedAt
    })
    .from(hospitals)
    .innerJoin(cities, eq(hospitals.cityId, cities.id))
    .orderBy(desc(hospitals.updatedAt), asc(hospitals.name));
}

export async function findHospitalOptions() {
  return db
    .select({
      id: hospitals.id,
      name: hospitals.name,
      slug: hospitals.slug,
      cityId: hospitals.cityId
    })
    .from(hospitals)
    .orderBy(asc(hospitals.name));
}

export async function findHospitalByIdWithRelations(id: string, exec: DbExecutor = db) {
  const hospital = await exec.query.hospitals.findFirst({ where: eq(hospitals.id, id) });
  if (!hospital) return null;

  const [specRows, treatRows] = await Promise.all([
    exec
      .select({ specialtyId: hospitalSpecialties.specialtyId })
      .from(hospitalSpecialties)
      .where(eq(hospitalSpecialties.hospitalId, id)),
    exec
      .select({ treatmentId: hospitalTreatments.treatmentId })
      .from(hospitalTreatments)
      .where(eq(hospitalTreatments.hospitalId, id))
  ]);

  return {
    ...hospital,
    specialtyIds: specRows.map((row) => row.specialtyId),
    treatmentIds: treatRows.map((row) => row.treatmentId)
  };
}

export async function findPublishedHospitals(input: {
  citySlug?: string;
  specialtySlug?: string;
  accreditation?: string;
  featuredOnly?: boolean;
  page: number;
  pageSize: number;
}) {
  const conditions = [eq(hospitals.isPublished, true), eq(cities.isPublished, true)];

  if (input.citySlug) {
    conditions.push(eq(cities.slug, input.citySlug));
  }
  if (input.featuredOnly) {
    conditions.push(eq(hospitals.isFeatured, true));
  }
  if (input.accreditation) {
    conditions.push(sql`${input.accreditation} = ANY(${hospitals.accreditations})`);
  }
  if (input.specialtySlug) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(hospitalSpecialties)
          .innerJoin(specialties, eq(hospitalSpecialties.specialtyId, specialties.id))
          .where(
            and(
              eq(hospitalSpecialties.hospitalId, hospitals.id),
              eq(specialties.slug, input.specialtySlug),
              eq(specialties.isPublished, true)
            )
          )
      )
    );
  }

  const whereClause = and(...conditions);
  const offset = (input.page - 1) * input.pageSize;

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: hospitals.id,
        name: hospitals.name,
        slug: hospitals.slug,
        tagline: hospitals.tagline,
        accreditations: hospitals.accreditations,
        bedCount: hospitals.bedCount,
        establishedYear: hospitals.establishedYear,
        logoKey: hospitals.logoKey,
        heroImageKey: hospitals.heroImageKey,
        isFeatured: hospitals.isFeatured,
        cityName: cities.name,
        citySlug: cities.slug,
        cityState: cities.state
      })
      .from(hospitals)
      .innerJoin(cities, eq(hospitals.cityId, cities.id))
      .where(whereClause)
      .orderBy(desc(hospitals.isFeatured), asc(hospitals.name))
      .limit(input.pageSize)
      .offset(offset),
    db
      .select({ total: count() })
      .from(hospitals)
      .innerJoin(cities, eq(hospitals.cityId, cities.id))
      .where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize
  };
}

export async function findPublishedHospitalDetailBySlug(slug: string) {
  const rows = await db
    .select({
      hospital: hospitals,
      city: {
        id: cities.id,
        name: cities.name,
        slug: cities.slug,
        state: cities.state
      }
    })
    .from(hospitals)
    .innerJoin(cities, eq(hospitals.cityId, cities.id))
    .where(and(eq(hospitals.slug, slug), eq(hospitals.isPublished, true)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  const hospitalId = row.hospital.id;

  const [hospSpecs, hospTreatments, hospDoctors, hospFaqs, hospTestimonials] = await Promise.all([
    db
      .select({ id: specialties.id, name: specialties.name, slug: specialties.slug })
      .from(hospitalSpecialties)
      .innerJoin(specialties, eq(hospitalSpecialties.specialtyId, specialties.id))
      .where(and(eq(hospitalSpecialties.hospitalId, hospitalId), eq(specialties.isPublished, true)))
      .orderBy(asc(specialties.name)),
    db
      .select({
        id: treatments.id,
        name: treatments.name,
        slug: treatments.slug,
        typicalHospitalStay: treatments.typicalHospitalStay
      })
      .from(hospitalTreatments)
      .innerJoin(treatments, eq(hospitalTreatments.treatmentId, treatments.id))
      .where(and(eq(hospitalTreatments.hospitalId, hospitalId), eq(treatments.isPublished, true)))
      .orderBy(asc(treatments.name)),
    db
      .select({
        id: doctors.id,
        name: doctors.name,
        slug: doctors.slug,
        designation: doctors.designation,
        qualifications: doctors.qualifications,
        experienceYears: doctors.experienceYears,
        photoKey: doctors.photoKey
      })
      .from(doctors)
      .where(
        and(
          eq(doctors.isPublished, true),
          or(
            eq(doctors.primaryHospitalId, hospitalId),
            inArray(
              doctors.id,
              db
                .select({ doctorId: doctorHospitals.doctorId })
                .from(doctorHospitals)
                .where(eq(doctorHospitals.hospitalId, hospitalId))
            )
          )
        )
      )
      .orderBy(desc(doctors.isFeatured), asc(doctors.name))
      .limit(16),
    db
      .select({ id: faqs.id, question: faqs.question, answerHtml: faqs.answerHtml })
      .from(faqs)
      .where(
        and(
          eq(faqs.entityType, "hospital"),
          eq(faqs.entityId, hospitalId),
          eq(faqs.isPublished, true)
        )
      )
      .orderBy(asc(faqs.displayOrder)),
    db
      .select({
        id: testimonials.id,
        patientName: testimonials.patientName,
        patientCountry: testimonials.patientCountry,
        quote: testimonials.quote
      })
      .from(testimonials)
      .where(and(eq(testimonials.hospitalId, hospitalId), eq(testimonials.isPublished, true)))
      .orderBy(desc(testimonials.isFeatured), desc(testimonials.createdAt))
      .limit(6)
  ]);

  return {
    hospital: row.hospital,
    city: row.city,
    specialties: hospSpecs,
    treatments: hospTreatments,
    doctors: hospDoctors,
    faqs: hospFaqs,
    testimonials: hospTestimonials
  };
}

export async function findPublishedHospitalSlugs() {
  return db
    .select({ slug: hospitals.slug, updatedAt: hospitals.updatedAt })
    .from(hospitals)
    .where(eq(hospitals.isPublished, true));
}

export async function insertHospitalWithRelations(
  data: HospitalWriteRecord,
  relations: { specialtyIds: readonly string[]; treatmentIds: readonly string[] },
  exec: DbExecutor
) {
  const [created] = await exec.insert(hospitals).values(data).returning();
  await syncHospitalRelations(exec, created.id, relations);
  return created;
}

export async function updateHospitalWithRelations(
  id: string,
  data: HospitalWriteRecord,
  relations: { specialtyIds: readonly string[]; treatmentIds: readonly string[] },
  exec: DbExecutor
) {
  const [updated] = await exec.update(hospitals).set(data).where(eq(hospitals.id, id)).returning();
  if (!updated) return null;
  await syncHospitalRelations(exec, updated.id, relations);
  return updated;
}

export async function deleteHospitalById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(hospitals)
    .where(eq(hospitals.id, id))
    .returning({ id: hospitals.id });
  return deleted ?? null;
}
