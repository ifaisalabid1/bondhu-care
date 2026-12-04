import { error } from "@sveltejs/kit";
import { SITE_CONFIG } from "#lib/config/site.js";
import { doctorFilterSchema, doctorInputSchema } from "#lib/schemas/catalog.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteDoctorById,
  findAllDoctorsAdmin,
  findDoctorByIdWithRelations,
  findDoctorOptions,
  findPublishedDoctorDetailBySlug,
  findPublishedDoctors,
  insertDoctorWithRelations,
  updateDoctorWithRelations,
  type DoctorWriteRecord
} from "#lib/server/repositories/doctors.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

function toDoctorWriteRecord(input: ReturnType<typeof doctorInputSchema.parse>): DoctorWriteRecord {
  const rich = prepareRichContent(input.contentJson, input.contentHtml);
  return {
    primaryHospitalId: input.primaryHospitalId,
    name: input.name,
    slug: input.slug,
    designation: input.designation,
    qualifications: input.qualifications,
    experienceYears: input.experienceYears,
    languagesSpoken: input.languagesSpoken,
    bioJson: rich.contentJson,
    bioHtml: rich.contentHtml,
    bioText: rich.contentText,
    photoKey: input.photoKey,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    isFeatured: input.isFeatured,
    isPublished: input.isPublished
  };
}

export function listPublishedDoctors(rawFilters: Record<string, unknown> = {}) {
  const filters = doctorFilterSchema.parse(rawFilters);
  return findPublishedDoctors({
    citySlug: filters.city || undefined,
    specialtySlug: filters.specialty || undefined,
    hospitalSlug: filters.hospital || undefined,
    page: filters.page,
    pageSize: SITE_CONFIG.publicPageSize
  });
}

export function listFeaturedDoctors(limit = 6) {
  return findPublishedDoctors({
    featuredOnly: true,
    page: 1,
    pageSize: limit
  });
}

export function getPublishedDoctorBySlug(slug: string) {
  return findPublishedDoctorDetailBySlug(slug);
}

export function listDoctorsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllDoctorsAdmin();
}

export function listDoctorOptionsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findDoctorOptions();
}

export async function getDoctorAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const doctor = await findDoctorByIdWithRelations(id);
  if (!doctor) error(404, "Doctor not found");
  return doctor;
}

export async function createDoctor(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = doctorInputSchema.parse(rawInput);
  const record = toDoctorWriteRecord(input);

  try {
    return await db.transaction((tx) =>
      insertDoctorWithRelations(
        record,
        {
          primaryHospitalId: input.primaryHospitalId,
          hospitalIds: input.hospitalIds,
          specialtyIds: input.specialtyIds,
          treatmentIds: input.treatmentIds
        },
        tx
      )
    );
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("doctor");
    if (isPgForeignKeyViolation(err)) {
      error(400, "Invalid hospital, specialty, or treatment selected.");
    }
    throw err;
  }
}

export async function updateDoctor(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = doctorInputSchema.parse(rawInput);
  const record = toDoctorWriteRecord(input);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findDoctorByIdWithRelations(id, tx);
      if (!existing) error(404, "Doctor not found");

      const updated = await updateDoctorWithRelations(
        id,
        record,
        {
          primaryHospitalId: input.primaryHospitalId,
          hospitalIds: input.hospitalIds,
          specialtyIds: input.specialtyIds,
          treatmentIds: input.treatmentIds
        },
        tx
      );
      if (!updated) error(404, "Doctor not found");

      if (existing.isPublished && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/doctors/${existing.slug}`, `/doctors/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("doctor");
    if (isPgForeignKeyViolation(err)) {
      error(400, "Invalid hospital, specialty, or treatment selected.");
    }
    throw err;
  }
}

export async function deleteDoctor(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteDoctorById(id, tx);
    if (!deleted) error(404, "Doctor not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "catalog.delete",
        entityType: "doctor",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
