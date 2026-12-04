import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseDoctorFormData } from "#lib/server/admin-form.js";
import { createDoctor } from "#lib/server/services/doctors.js";
import { listHospitalOptionsAdmin } from "#lib/server/services/hospitals.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const [hospitals, specialties, treatments] = await Promise.all([
    listHospitalOptionsAdmin(locals),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { hospitals, specialties, treatments };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    try {
      await createDoctor(locals, parseDoctorFormData(formData));
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/doctors");
  }
};
