import { redirect } from "@sveltejs/kit";
import type { Actions, PageServerLoad } from "./$types";
import { handleAdminActionError, parseStringField } from "#lib/server/admin-form.js";
import {
  addInquiryNote,
  assignInquiry,
  deleteInquiry,
  getInquiryDetailAdmin,
  updateInquiryStatus
} from "#lib/server/services/inquiries.js";

export const load: PageServerLoad = async ({ locals, params }) => {
  return getInquiryDetailAdmin(locals, params.id);
};

export const actions: Actions = {
  status: async ({ locals, params, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await updateInquiryStatus(
        locals,
        params.id,
        {
          status: formData.get("status"),
          note: formData.get("note")
        },
        getClientAddress()
      );
      return { action: "status", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  assign: async ({ locals, params, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await assignInquiry(
        locals,
        params.id,
        { assignedToUserId: formData.get("assignedToUserId") },
        getClientAddress()
      );
      return { action: "assign", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  note: async ({ locals, params, request }) => {
    const formData = await request.formData();
    try {
      await addInquiryNote(locals, params.id, {
        note: parseStringField(formData, "note")
      });
      return { action: "note", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  delete: async ({ locals, params, getClientAddress }) => {
    try {
      await deleteInquiry(locals, params.id, getClientAddress());
    } catch (err) {
      return handleAdminActionError(err);
    }
    redirect(303, "/admin/inquiries");
  }
};
