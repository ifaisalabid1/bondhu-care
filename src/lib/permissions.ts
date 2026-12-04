import { adminAc, userAc } from "better-auth/plugins/admin/access";

export const STAFF_ROLES = ["admin", "coordinator"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const staffRoles = {
  admin: adminAc,
  coordinator: userAc
};
