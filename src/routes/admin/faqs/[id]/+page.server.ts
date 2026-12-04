import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  loadFaqTargets,
  parseFaqFormData
} from "#lib/server/admin-form.js";
import { deleteFaq, getFaqAdmin, updateFaq } from "#lib/server/services/faqs.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [faq, targets] = await Promise.all([
    getFaqAdmin(locals, params.id),
    loadFaqTargets(locals)
  ]);
  return { faq, targets };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      const updated = await updateFaq(locals, params.id, parseFaqFormData(formData));
      return { saved: true, faq: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteFaq(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/faqs");
  }
};
