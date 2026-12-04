import { error } from "@sveltejs/kit";
import { STAFF_ROLES, type StaffRole } from "#lib/permissions.js";
import type { AuthSession } from "#lib/server/auth.js";

export type StaffUser = AuthSession["user"];

function isStaffRole(role: string | null | undefined): role is StaffRole {
  return typeof role === "string" && (STAFF_ROLES as readonly string[]).includes(role);
}

export function isAdmin(user: Pick<StaffUser, "role"> | null | undefined): boolean {
  return user?.role === "admin";
}

/** Ensures the caller is an authenticated, unbanned staff member (`admin` or `coordinator`). */
export function requireStaff(locals: App.Locals): StaffUser {
  const user = locals.user;
  if (!user || !locals.session) {
    error(401, "Authentication required");
  }
  if (user.banned || !isStaffRole(user.role)) {
    error(403, "Forbidden");
  }
  return user;
}

/** Ensures the caller is an authenticated, unbanned Super Admin (`admin` role). */
export function requireAdmin(locals: App.Locals): StaffUser {
  const user = requireStaff(locals);
  if (!isAdmin(user)) {
    error(403, "Admin access required");
  }
  return user;
}
