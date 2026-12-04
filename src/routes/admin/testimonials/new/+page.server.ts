import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseTestimonialFormData } from "#lib/server/admin-form.js";
import { listDoctorOptionsAdmin } from "#lib/server/services/doctors.js";
import { listHospitalOptionsAdmin } from "#lib/server/services/hospitals.js";
import { createTestimonial } from "#lib/server/services/testimonials.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const [hospitals, doctors, treatments] = await Promise.all([
    listHospitalOptionsAdmin(locals),
    listDoctorOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { hospitals, doctors, treatments };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    try {
      await createTestimonial(locals, parseTestimonialFormData(formData));
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/testimonials");
  }
};
