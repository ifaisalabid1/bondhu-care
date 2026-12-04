import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseArticleFormData } from "#lib/server/admin-form.js";
import { createArticle } from "#lib/server/services/articles.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const [specialties, treatments] = await Promise.all([
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { specialties, treatments };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    try {
      await createArticle(locals, parseArticleFormData(formData));
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/guides");
  }
};
