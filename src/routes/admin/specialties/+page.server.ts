import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteSpecialty, listSpecialtiesAdmin } from "#lib/server/services/specialties.js";

export const load: PageServerLoad = async ({ locals }) => {
  const specialties = await listSpecialtiesAdmin(locals);
  return { specialties };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Specialty ID is required." });

    try {
      await deleteSpecialty(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
