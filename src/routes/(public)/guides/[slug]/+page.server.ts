import { error } from "@sveltejs/kit";
import { getPublishedArticleBySlug } from "#lib/server/services/articles.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const detail = await getPublishedArticleBySlug(params.slug);
  if (!detail) {
    error(404, "Guide not found");
  }
  return detail;
};
