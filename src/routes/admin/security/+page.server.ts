import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals }) => {
  return {
    twoFactorEnabled: Boolean(locals.user?.twoFactorEnabled)
  };
};
