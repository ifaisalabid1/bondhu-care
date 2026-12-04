import { globalSearch } from "#lib/server/services/search.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const q = url.searchParams.get("q")?.trim() ?? "";
  const results = await globalSearch(q);
  return { results };
};
