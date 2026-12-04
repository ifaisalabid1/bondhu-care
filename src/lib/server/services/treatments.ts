import { error } from "@sveltejs/kit";
import { SITE_CONFIG } from "#lib/config/site.js";
import { treatmentInputSchema } from "#lib/schemas/catalog.js";
import { paginationQuerySchema } from "#lib/schemas/common.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteTreatmentById,
  findAllTreatmentsAdmin,
  findPublishedTreatmentDetailBySlug,
  findPublishedTreatments,
  findTreatmentById,
  findTreatmentOptions,
  insertTreatment,
  updateTreatmentById
} from "#lib/server/repositories/treatments.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

export function listPublishedTreatments(input: { specialtySlug?: string; page?: number } = {}) {
  const { page } = paginationQuerySchema.parse({
    page: input.page,
    pageSize: SITE_CONFIG.publicPageSize
  });
  return findPublishedTreatments({
    specialtySlug: input.specialtySlug?.trim() || undefined,
    page,
    pageSize: SITE_CONFIG.publicPageSize
  });
}

export function getPublishedTreatmentBySlug(slug: string) {
  return findPublishedTreatmentDetailBySlug(slug);
}

export function listTreatmentsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllTreatmentsAdmin();
}

export function listTreatmentOptionsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findTreatmentOptions();
}

export async function getTreatmentAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const treatment = await findTreatmentById(id);
  if (!treatment) error(404, "Treatment not found");
  return treatment;
}

export async function createTreatment(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = treatmentInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await insertTreatment({
      specialtyId: input.specialtyId,
      name: input.name,
      slug: input.slug,
      shortDescription: input.shortDescription,
      contentJson: rich.contentJson,
      contentHtml: rich.contentHtml,
      contentText: rich.contentText,
      typicalHospitalStay: input.typicalHospitalStay,
      typicalRecoveryTime: input.typicalRecoveryTime,
      heroImageKey: input.heroImageKey,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      isFeatured: input.isFeatured,
      isPublished: input.isPublished
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("treatment");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid specialty selected.");
    throw err;
  }
}

export async function updateTreatment(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = treatmentInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findTreatmentById(id, tx);
      if (!existing) error(404, "Treatment not found");

      const updated = await updateTreatmentById(
        id,
        {
          specialtyId: input.specialtyId,
          name: input.name,
          slug: input.slug,
          shortDescription: input.shortDescription,
          contentJson: rich.contentJson,
          contentHtml: rich.contentHtml,
          contentText: rich.contentText,
          typicalHospitalStay: input.typicalHospitalStay,
          typicalRecoveryTime: input.typicalRecoveryTime,
          heroImageKey: input.heroImageKey,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          isFeatured: input.isFeatured,
          isPublished: input.isPublished
        },
        tx
      );
      if (!updated) error(404, "Treatment not found");

      if (existing.isPublished && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/treatments/${existing.slug}`, `/treatments/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("treatment");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid specialty selected.");
    throw err;
  }
}

export async function deleteTreatment(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteTreatmentById(id, tx);
    if (!deleted) error(404, "Treatment not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "catalog.delete",
        entityType: "treatment",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
