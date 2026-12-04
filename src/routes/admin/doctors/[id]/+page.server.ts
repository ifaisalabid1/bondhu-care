import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseDoctorFormData } from "#lib/server/admin-form.js";
import { deleteDoctor, getDoctorAdmin, updateDoctor } from "#lib/server/services/doctors.js";
import { listHospitalOptionsAdmin } from "#lib/server/services/hospitals.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [doctor, hospitals, specialties, treatments] = await Promise.all([
    getDoctorAdmin(locals, params.id),
    listHospitalOptionsAdmin(locals),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { doctor, hospitals, specialties, treatments };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      const updated = await updateDoctor(locals, params.id, parseDoctorFormData(formData));
      return { saved: true, doctor: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteDoctor(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/doctors");
  }
};
