import { and, asc, count, desc, eq, exists, sql } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  cities,
  doctorHospitals,
  doctorSpecialties,
  doctorTreatments,
  doctors,
  faqs,
  hospitals,
  specialties,
  testimonials,
  treatments,
  type TipTapDoc
} from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface DoctorWriteRecord {
  primaryHospitalId: string | null;
  name: string;
  slug: string;
  designation: string;
  qualifications: string;
  experienceYears: number | null;
  languagesSpoken: string[];
  bioJson: TipTapDoc | null;
  bioHtml: string;
  bioText: string;
  photoKey: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface DoctorRelationIds {
  primaryHospitalId: string | null;
  hospitalIds: readonly string[];
  specialtyIds: readonly string[];
  treatmentIds: readonly string[];
}

function uniqueIds(ids: readonly string[]): string[] {
  return [...new Set(ids)];
}

async function syncDoctorRelations(
  exec: DbExecutor,
  doctorId: string,
  relations: DoctorRelationIds
): Promise<void> {
  const hospitalSet = new Set(relations.hospitalIds);
  if (relations.primaryHospitalId) {
    hospitalSet.add(relations.primaryHospitalId);
  }
  const hospitalIds = [...hospitalSet];
  const specialtyIds = uniqueIds(relations.specialtyIds);
  const treatmentIds = uniqueIds(relations.treatmentIds);

  await exec.delete(doctorHospitals).where(eq(doctorHospitals.doctorId, doctorId));
  await exec.delete(doctorSpecialties).where(eq(doctorSpecialties.doctorId, doctorId));
  await exec.delete(doctorTreatments).where(eq(doctorTreatments.doctorId, doctorId));

  if (hospitalIds.length > 0) {
    await exec.insert(doctorHospitals).values(
      hospitalIds.map((hospitalId) => ({
        doctorId,
        hospitalId,
        isPrimary: hospitalId === relations.primaryHospitalId
      }))
    );
  }

  if (specialtyIds.length > 0) {
    await exec
      .insert(doctorSpecialties)
      .values(specialtyIds.map((specialtyId) => ({ doctorId, specialtyId })));
  }

  if (treatmentIds.length > 0) {
    await exec
      .insert(doctorTreatments)
      .values(treatmentIds.map((treatmentId) => ({ doctorId, treatmentId })));
  }
}

export async function findAllDoctorsAdmin() {
  return db
    .select({
      id: doctors.id,
      name: doctors.name,
      slug: doctors.slug,
      designation: doctors.designation,
      experienceYears: doctors.experienceYears,
      primaryHospitalName: hospitals.name,
      isFeatured: doctors.isFeatured,
      isPublished: doctors.isPublished,
      updatedAt: doctors.updatedAt
    })
    .from(doctors)
    .leftJoin(hospitals, eq(doctors.primaryHospitalId, hospitals.id))
    .orderBy(desc(doctors.updatedAt), asc(doctors.name));
}

export async function findDoctorOptions() {
  return db
    .select({ id: doctors.id, name: doctors.name, slug: doctors.slug })
    .from(doctors)
    .orderBy(asc(doctors.name));
}

export async function findDoctorByIdWithRelations(id: string, exec: DbExecutor = db) {
  const doctor = await exec.query.doctors.findFirst({ where: eq(doctors.id, id) });
  if (!doctor) return null;

  const [hospRows, specRows, treatRows] = await Promise.all([
    exec
      .select({ hospitalId: doctorHospitals.hospitalId })
      .from(doctorHospitals)
      .where(eq(doctorHospitals.doctorId, id)),
    exec
      .select({ specialtyId: doctorSpecialties.specialtyId })
      .from(doctorSpecialties)
      .where(eq(doctorSpecialties.doctorId, id)),
    exec
      .select({ treatmentId: doctorTreatments.treatmentId })
      .from(doctorTreatments)
      .where(eq(doctorTreatments.doctorId, id))
  ]);

  return {
    ...doctor,
    hospitalIds: hospRows.map((row) => row.hospitalId),
    specialtyIds: specRows.map((row) => row.specialtyId),
    treatmentIds: treatRows.map((row) => row.treatmentId)
  };
}

export async function findPublishedDoctors(input: {
  citySlug?: string;
  specialtySlug?: string;
  hospitalSlug?: string;
  featuredOnly?: boolean;
  page: number;
  pageSize: number;
}) {
  const conditions = [eq(doctors.isPublished, true)];

  if (input.featuredOnly) {
    conditions.push(eq(doctors.isFeatured, true));
  }
  if (input.specialtySlug) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorSpecialties)
          .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
          .where(
            and(
              eq(doctorSpecialties.doctorId, doctors.id),
              eq(specialties.slug, input.specialtySlug),
              eq(specialties.isPublished, true)
            )
          )
      )
    );
  }
  if (input.hospitalSlug) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorHospitals)
          .innerJoin(hospitals, eq(doctorHospitals.hospitalId, hospitals.id))
          .where(
            and(
              eq(doctorHospitals.doctorId, doctors.id),
              eq(hospitals.slug, input.hospitalSlug),
              eq(hospitals.isPublished, true)
            )
          )
      )
    );
  }
  if (input.citySlug) {
    conditions.push(
      exists(
        db
          .select({ one: sql`1` })
          .from(doctorHospitals)
          .innerJoin(hospitals, eq(doctorHospitals.hospitalId, hospitals.id))
          .innerJoin(cities, eq(hospitals.cityId, cities.id))
          .where(
            and(
              eq(doctorHospitals.doctorId, doctors.id),
              eq(hospitals.isPublished, true),
              eq(cities.slug, input.citySlug),
              eq(cities.isPublished, true)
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
        id: doctors.id,
        name: doctors.name,
        slug: doctors.slug,
        designation: doctors.designation,
        qualifications: doctors.qualifications,
        experienceYears: doctors.experienceYears,
        languagesSpoken: doctors.languagesSpoken,
        photoKey: doctors.photoKey,
        isFeatured: doctors.isFeatured,
        primaryHospitalName: hospitals.name,
        primaryHospitalSlug: hospitals.slug,
        cityName: cities.name,
        citySlug: cities.slug
      })
      .from(doctors)
      .leftJoin(hospitals, eq(doctors.primaryHospitalId, hospitals.id))
      .leftJoin(cities, eq(hospitals.cityId, cities.id))
      .where(whereClause)
      .orderBy(desc(doctors.isFeatured), asc(doctors.name))
      .limit(input.pageSize)
      .offset(offset),
    db.select({ total: count() }).from(doctors).where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize
  };
}

export async function findPublishedDoctorDetailBySlug(slug: string) {
  const doctor = await db.query.doctors.findFirst({
    where: and(eq(doctors.slug, slug), eq(doctors.isPublished, true))
  });
  if (!doctor) return null;

  const [affiliatedHospitals, docSpecs, docTreatments, docFaqs, docTestimonials] =
    await Promise.all([
      db
        .select({
          id: hospitals.id,
          name: hospitals.name,
          slug: hospitals.slug,
          accreditations: hospitals.accreditations,
          cityName: cities.name,
          citySlug: cities.slug,
          isPrimary: doctorHospitals.isPrimary
        })
        .from(doctorHospitals)
        .innerJoin(hospitals, eq(doctorHospitals.hospitalId, hospitals.id))
        .innerJoin(cities, eq(hospitals.cityId, cities.id))
        .where(and(eq(doctorHospitals.doctorId, doctor.id), eq(hospitals.isPublished, true)))
        .orderBy(desc(doctorHospitals.isPrimary), asc(hospitals.name)),
      db
        .select({ id: specialties.id, name: specialties.name, slug: specialties.slug })
        .from(doctorSpecialties)
        .innerJoin(specialties, eq(doctorSpecialties.specialtyId, specialties.id))
        .where(and(eq(doctorSpecialties.doctorId, doctor.id), eq(specialties.isPublished, true)))
        .orderBy(asc(specialties.name)),
      db
        .select({ id: treatments.id, name: treatments.name, slug: treatments.slug })
        .from(doctorTreatments)
        .innerJoin(treatments, eq(doctorTreatments.treatmentId, treatments.id))
        .where(and(eq(doctorTreatments.doctorId, doctor.id), eq(treatments.isPublished, true)))
        .orderBy(asc(treatments.name)),
      db
        .select({ id: faqs.id, question: faqs.question, answerHtml: faqs.answerHtml })
        .from(faqs)
        .where(
          and(
            eq(faqs.entityType, "doctor"),
            eq(faqs.entityId, doctor.id),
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
        .where(and(eq(testimonials.doctorId, doctor.id), eq(testimonials.isPublished, true)))
        .orderBy(desc(testimonials.isFeatured), desc(testimonials.createdAt))
        .limit(6)
    ]);

  return {
    doctor,
    hospitals: affiliatedHospitals,
    specialties: docSpecs,
    treatments: docTreatments,
    faqs: docFaqs,
    testimonials: docTestimonials
  };
}

export async function findPublishedDoctorSlugs() {
  return db
    .select({ slug: doctors.slug, updatedAt: doctors.updatedAt })
    .from(doctors)
    .where(eq(doctors.isPublished, true));
}

export async function insertDoctorWithRelations(
  data: DoctorWriteRecord,
  relations: DoctorRelationIds,
  exec: DbExecutor
) {
  const [created] = await exec.insert(doctors).values(data).returning();
  await syncDoctorRelations(exec, created.id, relations);
  return created;
}

export async function updateDoctorWithRelations(
  id: string,
  data: DoctorWriteRecord,
  relations: DoctorRelationIds,
  exec: DbExecutor
) {
  const [updated] = await exec.update(doctors).set(data).where(eq(doctors.id, id)).returning();
  if (!updated) return null;
  await syncDoctorRelations(exec, updated.id, relations);
  return updated;
}

export async function deleteDoctorById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(doctors)
    .where(eq(doctors.id, id))
    .returning({ id: doctors.id });
  return deleted ?? null;
}
