import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteTreatment, listTreatmentsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const treatments = await listTreatmentsAdmin(locals);
  return { treatments };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Treatment ID is required." });

    try {
      await deleteTreatment(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
