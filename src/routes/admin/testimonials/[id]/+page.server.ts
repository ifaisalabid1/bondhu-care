import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseTestimonialFormData } from "#lib/server/admin-form.js";
import { listDoctorOptionsAdmin } from "#lib/server/services/doctors.js";
import { listHospitalOptionsAdmin } from "#lib/server/services/hospitals.js";
import {
  deleteTestimonial,
  getTestimonialAdmin,
  updateTestimonial
} from "#lib/server/services/testimonials.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [testimonial, hospitals, doctors, treatments] = await Promise.all([
    getTestimonialAdmin(locals, params.id),
    listHospitalOptionsAdmin(locals),
    listDoctorOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { testimonial, hospitals, doctors, treatments };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      const updated = await updateTestimonial(
        locals,
        params.id,
        parseTestimonialFormData(formData)
      );
      return { saved: true, testimonial: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteTestimonial(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/testimonials");
  }
};
