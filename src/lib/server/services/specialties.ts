import { error } from "@sveltejs/kit";
import { specialtyInputSchema } from "#lib/schemas/catalog.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteSpecialtyById,
  findAllSpecialtiesAdmin,
  findPublishedSpecialties,
  findPublishedSpecialtyDetailBySlug,
  findSpecialtyById,
  findSpecialtyOptions,
  insertSpecialty,
  updateSpecialtyById
} from "#lib/server/repositories/specialties.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

export function listPublishedSpecialties(options?: { featuredOnly?: boolean }) {
  return findPublishedSpecialties(options);
}

export function getPublishedSpecialtyBySlug(slug: string) {
  return findPublishedSpecialtyDetailBySlug(slug);
}

export function listSpecialtiesAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllSpecialtiesAdmin();
}

export function listSpecialtyOptionsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findSpecialtyOptions();
}

export async function getSpecialtyAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const specialty = await findSpecialtyById(id);
  if (!specialty) error(404, "Specialty not found");
  return specialty;
}

export async function createSpecialty(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = specialtyInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await insertSpecialty({
      name: input.name,
      slug: input.slug,
      shortDescription: input.shortDescription,
      contentJson: rich.contentJson,
      contentHtml: rich.contentHtml,
      contentText: rich.contentText,
      iconName: input.iconName,
      heroImageKey: input.heroImageKey,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      displayOrder: input.displayOrder,
      isFeatured: input.isFeatured,
      isPublished: input.isPublished
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("specialty");
    throw err;
  }
}

export async function updateSpecialty(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = specialtyInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findSpecialtyById(id, tx);
      if (!existing) error(404, "Specialty not found");

      const updated = await updateSpecialtyById(
        id,
        {
          name: input.name,
          slug: input.slug,
          shortDescription: input.shortDescription,
          contentJson: rich.contentJson,
          contentHtml: rich.contentHtml,
          contentText: rich.contentText,
          iconName: input.iconName,
          heroImageKey: input.heroImageKey,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          displayOrder: input.displayOrder,
          isFeatured: input.isFeatured,
          isPublished: input.isPublished
        },
        tx
      );
      if (!updated) error(404, "Specialty not found");

      if (existing.isPublished && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/specialties/${existing.slug}`, `/specialties/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("specialty");
    throw err;
  }
}

export async function deleteSpecialty(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  try {
    await db.transaction(async (tx) => {
      const deleted = await deleteSpecialtyById(id, tx);
      if (!deleted) error(404, "Specialty not found");

      await recordAuditLog(
        {
          actorUserId: actor.id,
          action: "catalog.delete",
          entityType: "specialty",
          entityId: id,
          ipAddress: ipAddress ?? null
        },
        tx
      );
    });
  } catch (err) {
    if (isPgForeignKeyViolation(err)) {
      error(409, "Cannot delete a specialty that still has treatments assigned to it.");
    }
    throw err;
  }
}
