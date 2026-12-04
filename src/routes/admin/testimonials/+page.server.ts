import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteTestimonial, listTestimonialsAdmin } from "#lib/server/services/testimonials.js";

export const load: PageServerLoad = async ({ locals }) => {
  const testimonials = await listTestimonialsAdmin(locals);
  return { testimonials };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Testimonial ID is required." });

    try {
      await deleteTestimonial(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
