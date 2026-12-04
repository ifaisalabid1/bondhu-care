import { listPublishedArticles } from "#lib/server/services/articles.js";
import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const specialty = url.searchParams.get("specialty")?.trim() ?? "";
  const pageRaw = Number(url.searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const [articlesPage, specialties] = await Promise.all([
    listPublishedArticles({
      specialtySlug: specialty || undefined,
      page
    }),
    listPublishedSpecialties()
  ]);

  return {
    guides: articlesPage.items,
    total: articlesPage.total,
    page: articlesPage.page,
    pageSize: articlesPage.pageSize,
    specialties,
    selectedSpecialty: specialty
  };
};
