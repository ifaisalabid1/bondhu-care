import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteCity, listCitiesAdmin } from "#lib/server/services/cities.js";

export const load: PageServerLoad = async ({ locals }) => {
  const cities = await listCitiesAdmin(locals);
  return { cities };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "City ID is required." });

    try {
      await deleteCity(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
