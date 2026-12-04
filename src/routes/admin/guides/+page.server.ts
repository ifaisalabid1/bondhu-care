import { fail } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import { deleteArticle, listArticlesAdmin } from "#lib/server/services/articles.js";

export const load: PageServerLoad = async ({ locals }) => {
  const articles = await listArticlesAdmin(locals);
  return { articles };
};

export const actions: Actions = {
  delete: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    const id = parseStringField(formData, "id");
    if (!id) return fail(400, { message: "Guide ID is required." });

    try {
      await deleteArticle(locals, id, getClientAddress());
      return { deleted: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
