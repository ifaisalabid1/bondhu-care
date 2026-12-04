import { error } from "@sveltejs/kit";
import type { TipTapDocInput } from "#lib/schemas/common.js";
import { extractPlainText, sanitizeRichHtml } from "#lib/server/sanitize.js";

export function prepareRichContent(contentJson: TipTapDocInput | null, dirtyHtml: string) {
  const contentHtml = sanitizeRichHtml(dirtyHtml);
  const contentText = extractPlainText(contentHtml);
  return {
    contentJson,
    contentHtml,
    contentText
  };
}

export function isPgUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? err.code : undefined;
  if (code === "23505") return true;
  if ("cause" in err && err.cause && typeof err.cause === "object") {
    return (err.cause as { code?: unknown }).code === "23505";
  }
  return false;
}

export function isPgForeignKeyViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? err.code : undefined;
  if (code === "23503") return true;
  if ("cause" in err && err.cause && typeof err.cause === "object") {
    return (err.cause as { code?: unknown }).code === "23503";
  }
  return false;
}

export function throwDuplicateSlugError(entityLabel: string): never {
  error(409, `A ${entityLabel} with this slug already exists.`);
}
