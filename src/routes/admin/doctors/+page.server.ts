import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteDoctor, listDoctorsAdmin } from "#lib/server/services/doctors.js";

export const load: PageServerLoad = async ({ locals }) => {
  const doctors = await listDoctorsAdmin(locals);
  return { doctors };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Doctor ID is required." });

    try {
      await deleteDoctor(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
