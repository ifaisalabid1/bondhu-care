import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseHospitalFormData } from "#lib/server/admin-form.js";
import { listCityOptionsAdmin } from "#lib/server/services/cities.js";
import {
  deleteHospital,
  getHospitalAdmin,
  updateHospital
} from "#lib/server/services/hospitals.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [hospital, cities, specialties, treatments] = await Promise.all([
    getHospitalAdmin(locals, params.id),
    listCityOptionsAdmin(locals),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { hospital, cities, specialties, treatments };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      const updated = await updateHospital(locals, params.id, parseHospitalFormData(formData));
      return { saved: true, hospital: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteHospital(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/hospitals");
  }
};
