import { error } from "@sveltejs/kit";
import { cityInputSchema } from "#lib/schemas/catalog.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteCityById,
  findAllCitiesAdmin,
  findCityById,
  findCityOptions,
  findPublishedCities,
  findPublishedCityDetailBySlug,
  insertCity,
  updateCityById
} from "#lib/server/repositories/cities.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

export function listPublishedCities() {
  return findPublishedCities();
}

export function getPublishedCityBySlug(slug: string) {
  return findPublishedCityDetailBySlug(slug);
}

export function listCitiesAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllCitiesAdmin();
}

export function listCityOptionsAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findCityOptions();
}

export async function getCityAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const city = await findCityById(id);
  if (!city) error(404, "City not found");
  return city;
}

export async function createCity(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = cityInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await insertCity({
      name: input.name,
      slug: input.slug,
      state: input.state,
      shortDescription: input.shortDescription,
      contentJson: rich.contentJson,
      contentHtml: rich.contentHtml,
      contentText: rich.contentText,
      heroImageKey: input.heroImageKey,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      displayOrder: input.displayOrder,
      isPublished: input.isPublished
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("city");
    throw err;
  }
}

export async function updateCity(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = cityInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findCityById(id, tx);
      if (!existing) error(404, "City not found");

      const updated = await updateCityById(
        id,
        {
          name: input.name,
          slug: input.slug,
          state: input.state,
          shortDescription: input.shortDescription,
          contentJson: rich.contentJson,
          contentHtml: rich.contentHtml,
          contentText: rich.contentText,
          heroImageKey: input.heroImageKey,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          displayOrder: input.displayOrder,
          isPublished: input.isPublished
        },
        tx
      );
      if (!updated) error(404, "City not found");

      if (existing.isPublished && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/cities/${existing.slug}`, `/cities/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("city");
    throw err;
  }
}

export async function deleteCity(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  try {
    await db.transaction(async (tx) => {
      const deleted = await deleteCityById(id, tx);
      if (!deleted) error(404, "City not found");

      await recordAuditLog(
        {
          actorUserId: actor.id,
          action: "catalog.delete",
          entityType: "city",
          entityId: id,
          ipAddress: ipAddress ?? null
        },
        tx
      );
    });
  } catch (err) {
    if (isPgForeignKeyViolation(err)) {
      error(409, "Cannot delete a city that still has hospitals assigned to it.");
    }
    throw err;
  }
}
