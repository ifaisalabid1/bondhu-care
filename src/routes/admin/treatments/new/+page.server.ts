import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { createTreatment } from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals }) => {
  const specialties = await listSpecialtyOptionsAdmin(locals);
  return { specialties };
};

export const actions: Actions = {
  default: async ({ locals, request }) => {
    const formData = await request.formData();
    const payload = {
      specialtyId: formData.get("specialtyId"),
      name: formData.get("name"),
      slug: formData.get("slug"),
      shortDescription: formData.get("shortDescription"),
      contentJson: parseRichJsonField(formData.get("contentJson")),
      contentHtml: formData.get("contentHtml"),
      typicalHospitalStay: formData.get("typicalHospitalStay"),
      typicalRecoveryTime: formData.get("typicalRecoveryTime"),
      heroImageKey: formData.get("heroImageKey"),
      seoTitle: formData.get("seoTitle"),
      seoDescription: formData.get("seoDescription"),
      isFeatured: parseBooleanField(formData, "isFeatured"),
      isPublished: parseBooleanField(formData, "isPublished")
    };

    try {
      await createTreatment(locals, payload);
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/treatments");
  }
};
