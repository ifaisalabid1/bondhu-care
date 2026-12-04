import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const specialties = await listPublishedSpecialties();
  return { specialties };
};
