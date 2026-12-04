import type { PageServerLoad } from "./$types";
import { getDashboardStats } from "#lib/server/services/inquiries.js";

export const load: PageServerLoad = async ({ locals }) => {
  const stats = await getDashboardStats(locals);
  return { stats };
};
