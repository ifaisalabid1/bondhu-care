import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import { listPublishedTreatments } from "#lib/server/services/treatments.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const specialty = url.searchParams.get("specialty")?.trim() ?? "";
  const pageRaw = Number(url.searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const [treatmentsPage, specialties] = await Promise.all([
    listPublishedTreatments({
      specialtySlug: specialty || undefined,
      page
    }),
    listPublishedSpecialties()
  ]);

  return {
    treatments: treatmentsPage.items,
    total: treatmentsPage.total,
    page: treatmentsPage.page,
    pageSize: treatmentsPage.pageSize,
    specialties,
    selectedSpecialty: specialty
  };
};
