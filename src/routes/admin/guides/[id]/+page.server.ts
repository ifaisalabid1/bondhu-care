import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseArticleFormData } from "#lib/server/admin-form.js";
import { deleteArticle, getArticleAdmin, updateArticle } from "#lib/server/services/articles.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [article, specialties, treatments] = await Promise.all([
    getArticleAdmin(locals, params.id),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals)
  ]);
  return { article, specialties, treatments };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      const updated = await updateArticle(locals, params.id, parseArticleFormData(formData));
      return { saved: true, article: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteArticle(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/guides");
  }
};
