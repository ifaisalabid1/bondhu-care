import { redirect } from "@sveltejs/kit";
import type { Actions } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import { createCity } from "#lib/server/services/cities.js";

export const actions: Actions = {
  default: async ({ locals, request }) => {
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
      await createCity(locals, payload);
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/cities");
  }
};
