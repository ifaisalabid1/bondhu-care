import { redirect } from "@sveltejs/kit";
import type { Actions } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import { createSpecialty } from "#lib/server/services/specialties.js";

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    const payload = {
      name: formData.get("name"),
      slug: formData.get("slug"),
      shortDescription: formData.get("shortDescription"),
      contentJson: parseRichJsonField(formData.get("contentJson")),
      contentHtml: formData.get("contentHtml"),
      iconName: formData.get("iconName"),
      heroImageKey: formData.get("heroImageKey"),
      seoTitle: formData.get("seoTitle"),
      seoDescription: formData.get("seoDescription"),
      displayOrder: formData.get("displayOrder"),
      isFeatured: parseBooleanField(formData, "isFeatured"),
      isPublished: parseBooleanField(formData, "isPublished")
    };

    try {
      await createSpecialty(locals, payload);
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/specialties");
  }
};
