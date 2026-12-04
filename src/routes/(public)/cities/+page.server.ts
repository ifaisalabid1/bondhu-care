import { listPublishedCities } from "#lib/server/services/cities.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const cities = await listPublishedCities();
  return { cities };
};
