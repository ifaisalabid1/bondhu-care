import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import {
  deleteSpecialty,
  getSpecialtyAdmin,
  updateSpecialty
} from "#lib/server/services/specialties.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const specialty = await getSpecialtyAdmin(locals, params.id);
  return { specialty };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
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
      const updated = await updateSpecialty(locals, params.id, payload);
      return { saved: true, specialty: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteSpecialty(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/specialties");
  }
};
