import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = ({ locals }) => {
  if (!locals.user) {
    return { user: null };
  }

  return {
    user: {
      id: locals.user.id,
      name: locals.user.name,
      email: locals.user.email,
      role: locals.user.role === "admin" ? ("admin" as const) : ("coordinator" as const),
      twoFactorEnabled: Boolean(locals.user.twoFactorEnabled)
    }
  };
};
