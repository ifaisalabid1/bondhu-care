import { error } from "@sveltejs/kit";
import { faqInputSchema, type FAQ_ENTITY_TYPES } from "#lib/schemas/content.js";
import { requireAdmin, requireStaff } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import {
  deleteFaqById,
  findAllFaqsAdmin,
  findFaqById,
  findPublishedGlobalFaqs,
  insertFaq,
  updateFaqById
} from "#lib/server/repositories/content.js";
import { sanitizeRichHtml } from "#lib/server/sanitize.js";
import { recordAuditLog } from "#lib/server/services/audit.js";

export function listPublishedGlobalFaqs() {
  return findPublishedGlobalFaqs();
}

export function listFaqsAdmin(locals: App.Locals, entityType?: (typeof FAQ_ENTITY_TYPES)[number]) {
  requireStaff(locals);
  return findAllFaqsAdmin(entityType);
}

export async function getFaqAdmin(locals: App.Locals, id: string) {
  requireStaff(locals);
  const faq = await findFaqById(id);
  if (!faq) error(404, "FAQ not found");
  return faq;
}

export function createFaq(locals: App.Locals, rawInput: unknown) {
  requireStaff(locals);
  const input = faqInputSchema.parse(rawInput);

  return insertFaq({
    entityType: input.entityType,
    entityId: input.entityType === "global" ? null : input.entityId,
    question: input.question,
    answerJson: input.answerJson,
    answerHtml: sanitizeRichHtml(input.answerHtml),
    displayOrder: input.displayOrder,
    isPublished: input.isPublished
  });
}

export async function updateFaq(locals: App.Locals, id: string, rawInput: unknown) {
  requireStaff(locals);
  const input = faqInputSchema.parse(rawInput);

  const updated = await updateFaqById(id, {
    entityType: input.entityType,
    entityId: input.entityType === "global" ? null : input.entityId,
    question: input.question,
    answerJson: input.answerJson,
    answerHtml: sanitizeRichHtml(input.answerHtml),
    displayOrder: input.displayOrder,
    isPublished: input.isPublished
  });

  if (!updated) error(404, "FAQ not found");
  return updated;
}

export async function deleteFaq(locals: App.Locals, id: string, ipAddress?: string | null) {
  const actor = requireAdmin(locals);

  await db.transaction(async (tx) => {
    const deleted = await deleteFaqById(id, tx);
    if (!deleted) error(404, "FAQ not found");

    await recordAuditLog(
      {
        actorUserId: actor.id,
        action: "content.delete",
        entityType: "faq",
        entityId: id,
        ipAddress: ipAddress ?? null
      },
      tx
    );
  });
}
