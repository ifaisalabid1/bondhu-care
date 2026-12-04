import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseHospitalFormData } from "#lib/server/admin-form.js";
import { listCityOptionsAdmin } from "#lib/server/services/cities.js";
import { createHospital } from "#lib/server/services/hospitals.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const [cities, specialties, treatments] = await Promise.all([
    listCityOptionsAdmin(locals),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { cities, specialties, treatments };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    try {
      await createHospital(locals, parseHospitalFormData(formData));
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/hospitals");
  }
};
