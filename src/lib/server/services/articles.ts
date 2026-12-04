import { error } from "@sveltejs/kit";
import { SITE_CONFIG } from "#lib/config/site.js";
import { paginationQuerySchema } from "#lib/schemas/common.js";
import { articleInputSchema } from "#lib/schemas/content.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteArticleById,
  findAllArticlesAdmin,
  findArticleById,
  findPublishedArticleBySlug,
  findPublishedArticles,
  insertArticle,
  updateArticleById
} from "#lib/server/repositories/content.js";
import { estimateReadingTimeMinutes } from "#lib/server/sanitize.js";
import { recordAuditLog } from "#lib/server/services/audit.js";
import {
  isPgForeignKeyViolation,
  isPgUniqueViolation,
  prepareRichContent,
  throwDuplicateSlugError
} from "#lib/server/services/catalog-helpers.js";
import { recordSlugChange } from "#lib/server/services/redirects.js";

export function listPublishedArticles(input: { specialtySlug?: string; page?: number } = {}) {
  const { page } = paginationQuerySchema.parse({
    page: input.page,
    pageSize: SITE_CONFIG.publicPageSize
  });
  return findPublishedArticles({
    specialtySlug: input.specialtySlug?.trim() || undefined,
    page,
    pageSize: SITE_CONFIG.publicPageSize
  });
}

export function getPublishedArticleBySlug(slug: string) {
  return findPublishedArticleBySlug(slug);
}

export function listArticlesAdmin(locals: App.Locals) {
  requireStaff(locals);
  return findAllArticlesAdmin();
}

export async function getArticleAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const article = await findArticleById(id);
  if (!article) error(404, "Guide not found");
  return article;
}

export async function createArticle(locals: App.Locals, rawInput: unknown) {
  const actor = requireStaff(locals);
  const input = articleInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);
  const readingTimeMinutes = estimateReadingTimeMinutes(rich.contentText);

  try {
    return await insertArticle({
      specialtyId: input.specialtyId,
      treatmentId: input.treatmentId,
      authorId: actor.id,
      title: input.title,
      slug: input.slug,
      excerpt: input.excerpt,
      contentJson: rich.contentJson,
      contentHtml: rich.contentHtml,
      contentText: rich.contentText,
      coverImageKey: input.coverImageKey,
      readingTimeMinutes,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      status: input.status,
      publishedAt: input.status === "published" ? new Date() : null
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("guide");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid specialty or treatment selected.");
    throw err;
  }
}

export async function updateArticle(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = articleInputSchema.parse(rawInput);
  const rich = prepareRichContent(input.contentJson, input.contentHtml);
  const readingTimeMinutes = estimateReadingTimeMinutes(rich.contentText);

  try {
    return await db.transaction(async (tx) => {
      const existing = await findArticleById(id, tx);
      if (!existing) error(404, "Guide not found");

      const publishedAt =
        input.status === "published" ? (existing.publishedAt ?? new Date()) : null;

      const updated = await updateArticleById(
        id,
        {
          specialtyId: input.specialtyId,
          treatmentId: input.treatmentId,
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          contentJson: rich.contentJson,
          contentHtml: rich.contentHtml,
          contentText: rich.contentText,
          coverImageKey: input.coverImageKey,
          readingTimeMinutes,
          seoTitle: input.seoTitle,
          seoDescription: input.seoDescription,
          status: input.status,
          publishedAt
        },
        tx
      );
      if (!updated) error(404, "Guide not found");

      if (existing.status === "published" && existing.slug !== updated.slug) {
        await recordSlugChange(tx, `/guides/${existing.slug}`, `/guides/${updated.slug}`);
      }

      return updated;
    });
  } catch (err) {
    if (isPgUniqueViolation(err)) throwDuplicateSlugError("guide");
    if (isPgForeignKeyViolation(err)) error(400, "Invalid specialty or treatment selected.");
    throw err;
  }
}

export async function deleteArticle(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteArticleById(id, tx);
    if (!deleted) error(404, "Guide not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "content.delete",
        entityType: "article",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
