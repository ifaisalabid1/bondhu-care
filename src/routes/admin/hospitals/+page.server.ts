import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteHospital, listHospitalsAdmin } from "#lib/server/services/hospitals.js";

export const load: PageServerLoad = async ({ locals }) => {
  const hospitals = await listHospitalsAdmin(locals);
  return { hospitals };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Hospital ID is required." });

    try {
      await deleteHospital(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
