import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import { deleteCity, getCityAdmin, updateCity } from "#lib/server/services/cities.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const city = await getCityAdmin(locals, params.id);
  return { city };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
    const formData = await request.formData();
    const payload = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      state: formData.get("state"),
      shortDescription: formData.get("shortDescription"),
      contentJson: parseRichJsonField(formData.get("contentJson")),
      contentHtml: formData.get("contentHtml"),
      heroImageKey: formData.get("heroImageKey"),
      seoTitle: formData.get("seoTitle"),
      seoDescription: formData.get("seoDescription"),
      displayOrder: formData.get("displayOrder"),
      isPublished: parseBooleanField(formData, "isPublished")
    };

    try {
      const updated = await updateCity(locals, params.id, payload);
      return { saved: true, city: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteCity(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/cities");
  }
};
