import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseRichJsonField
} from "#lib/server/admin-form.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import {
  deleteTreatment,
  getTreatmentAdmin,
  updateTreatment
} from "#lib/server/services/treatments.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  const [treatment, specialties] = await Promise.all([
    getTreatmentAdmin(locals, params.id),
    listSpecialtyOptionsAdmin(locals)
  ]);
  return { treatment, specialties };
};

export const actions: Actions = {
  save: async ({ locals, params, request }) => {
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
      const updated = await updateTreatment(locals, params.id, payload);
      return { saved: true, treatment: updated };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteTreatment(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }

    redirect(303, "/admin/treatments");
  }
};
