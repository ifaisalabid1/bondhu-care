import { error } from "@sveltejs/kit";
import { SITE_CONFIG } from "#lib/config/site.js";
import { hospitalFilterSchema, hospitalInputSchema } from "#lib/schemas/catalog.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteHospitalById,
  findAllHospitalsAdmin,
  findHospitalByIdWithRelations,
  findHospitalOptions,
  findPublishedHospitalDetailBySlug,
  findPublishedHospitals,
  insertHospitalWithRelations,
  updateHospitalWithRelations,
  type HospitalWriteRecord
} from "#lib/server/repositories/hospitals.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

function toHospitalWriteRecord(
  input: ReturnType<typeof hospitalInputSchema.parse>
): HospitalWriteRecord {
  const rich = prepareRichContent(input.contentJson, input.contentHtml);
  return {
    cityId: input.cityId,
    name: input.name,
    slug: input.slug,
    tagline: input.tagline,
    contentJson: rich.contentJson,
    contentHtml: rich.contentHtml,
    contentText: rich.contentText,
    address: input.address,
    pincode: input.pincode,
    latitude: input.latitude,
    longitude: input.longitude,
    establishedYear: input.establishedYear,
    bedCount: input.bedCount,
    icuBedCount: input.icuBedCount,
    accreditations: input.accreditations,
    airportDistanceKm: input.airportDistanceKm,
    logoKey: input.logoKey,
    heroImageKey: input.heroImageKey,
    galleryKeys: input.galleryKeys,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    isFeatured: input.isFeatured,
    isPublished: input.isPublished
  };
}

export function listPublishedHospitals(rawFilters: Record<string, unknown> = {}) {
  const filters = hospitalFilterSchema.parse(rawFilters);
  return findPublishedHospitals({
    citySlug: filters.city || undefined,
    specialtySlug: filters.specialty || undefined,
    accreditation: filters.accreditation || undefined,
    page: filters.page,
    pageSize: SITE_CONFIG.publicPageSize
  });
}

export function listFeaturedHospitals(limit = 6) {
  return findPublishedHospitals({
    featuredOnly: true,
    page: 1,
    pageSize: limit
  });
}

export function getPublishedHospitalBySlug(slug: string) {
  return findPublishedHospitalDetailBySlug(slug);
}

export function listHospitalsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllHospitalsAdmin();
}

export function listHospitalOptionsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findHospitalOptions();
}

export async function getHospitalAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const hospital = await findHospitalByIdWithRelations(id);
  if (!hospital) error(404, "Hospital not found");
  return hospital;
}

export async function createHospital(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = hospitalInputSchema.parse(rawInput);
  const record = toHospitalWriteRecord(input);

  try {
    return await db.transaction((tx) =>
      insertHospitalWithRelations(
        record,
        { specialtyIds: input.specialtyIds, treatmentIds: input.treatmentIds },
        tx
      )
    );
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("hospital");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid city, specialty, or treatment selected.");
    throw err;
  }
}

export async function updateHospital(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = hospitalInputSchema.parse(rawInput);
  const record = toHospitalWriteRecord(input);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findHospitalByIdWithRelations(id, tx);
      if (!existing) error(404, "Hospital not found");

      const updated = await updateHospitalWithRelations(
        id,
        record,
        { specialtyIds: input.specialtyIds, treatmentIds: input.treatmentIds },
        tx
      );
      if (!updated) error(404, "Hospital not found");

      if (existing.isPublished && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/hospitals/${existing.slug}`, `/hospitals/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("hospital");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid city, specialty, or treatment selected.");
    throw err;
  }
}

export async function deleteHospital(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteHospitalById(id, tx);
    if (!deleted) error(404, "Hospital not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "catalog.delete",
        entityType: "hospital",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
