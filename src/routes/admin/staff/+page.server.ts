import type { Actions, PageServerLoad } from "./$types";
import {
  handleAdminActionError,
  parseBooleanField,
  parseStringField
} from "#lib/server/admin-form.js";
import {
  createStaffMember,
  listStaffMembers,
  resetStaffTwoFactor,
  setStaffMemberBanStatus,
  updateStaffMemberRole
} from "#lib/server/services/staff.js";

export const load: PageServerLoad = async ({ locals }) => {
  const staff = await listStaffMembers(locals);
  return { staff };
};

export const actions: Actions = {
  create: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await createStaffMember(
        locals,
        {
          name: parseStringField(formData, "name"),
          email: parseStringField(formData, "email"),
          role: formData.get("role")
        },
        getClientAddress()
      );
      return { action: "create", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  role: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await updateStaffMemberRole(
        locals,
        request.headers,
        {
          userId: parseStringField(formData, "userId"),
          role: formData.get("role")
        },
        getClientAddress()
      );
      return { action: "role", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  ban: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await setStaffMemberBanStatus(
        locals,
        request.headers,
        {
          userId: parseStringField(formData, "userId"),
          banned: parseBooleanField(formData, "banned"),
          banReason: parseStringField(formData, "banReason")
        },
        getClientAddress()
      );
      return { action: "ban", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  },

  resetTwoFactor: async ({ locals, request, getClientAddress }) => {
    const formData = await request.formData();
    try {
      await resetStaffTwoFactor(
        locals,
        {
          userId: parseStringField(formData, "userId")
        },
        getClientAddress()
      );
      return { action: "resetTwoFactor", saved: true };
    } catch (err) {
      return handleAdminActionError(err);
    }
  }
};
