import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  loadFaqTargets,
  parseStringField
} from "#lib/server/admin-form.js";
import { deleteFaq, listFaqsAdmin } from "#lib/server/services/faqs.js";

export const load: PageServerLoad = async ({ locals }) => {
  const [faqRows, targets] = await Promise.all([listFaqsAdmin(locals), loadFaqTargets(locals)]);

  const nameLookup = new Map<string, string>();
  for (const item of [
    ...targets.city,
    ...targets.specialty,
    ...targets.treatment,
    ...targets.hospital,
    ...targets.doctor
  ]) {
    nameLookup.set(item.id, item.name);
  }

  return {
    faqs: faqRows.map((row) => ({
      ...row,
      targetName: row.entityId ? (nameLookup.get(row.entityId) ?? row.entityId) : null
    }))
  };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "FAQ ID is required." });

    try {
      await deleteFaq(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
