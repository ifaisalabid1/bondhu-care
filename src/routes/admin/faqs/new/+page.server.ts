import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  loadFaqTargets,
  parseFaqFormData
} from "#lib/server/admin-form.js";
import { createFaq } from "#lib/server/services/faqs.js";

export const load: PageServerLoad = async ({ locals }) => {
  const targets = await loadFaqTargets(locals);
  return { targets };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    try {
      await createFaq(locals, parseFaqFormData(formData));
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/faqs");
  }
};
