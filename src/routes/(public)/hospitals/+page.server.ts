import { listPublishedCities } from "#lib/server/services/cities.js";
import { listPublishedHospitals } from "#lib/server/services/hospitals.js";
import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const city = url.searchParams.get("city")?.trim() ?? "";
  const specialty = url.searchParams.get("specialty")?.trim() ?? "";
  const accreditation = url.searchParams.get("accreditation")?.trim() ?? "";
  const pageParam = url.searchParams.get("page")?.trim() ?? "1";

  const [hospitalsPage, cities, specialties] = await Promise.all([
    listPublishedHospitals({
      city: city || undefined,
      specialty: specialty || undefined,
      accreditation: accreditation || undefined,
      page: pageParam
    }),
    listPublishedCities(),
    listPublishedSpecialties()
  ]);

  return {
    hospitals: hospitalsPage.items,
    total: hospitalsPage.total,
    page: hospitalsPage.page,
    pageSize: hospitalsPage.pageSize,
    cities,
    specialties,
    filters: {
      city,
      specialty,
      accreditation
    }
  };
};
