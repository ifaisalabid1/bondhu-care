import { listPublishedCities } from "#lib/server/services/cities.js";
import { listPublishedDoctors } from "#lib/server/services/doctors.js";
import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const city = url.searchParams.get("city")?.trim() ?? "";
  const specialty = url.searchParams.get("specialty")?.trim() ?? "";
  const hospital = url.searchParams.get("hospital")?.trim() ?? "";
  const pageParam = url.searchParams.get("page")?.trim() ?? "1";

  const [doctorsPage, cities, specialties] = await Promise.all([
    listPublishedDoctors({
      city: city || undefined,
      specialty: specialty || undefined,
      hospital: hospital || undefined,
      page: pageParam
    }),
    listPublishedCities(),
    listPublishedSpecialties()
  ]);

  return {
    doctors: doctorsPage.items,
    total: doctorsPage.total,
    page: doctorsPage.page,
    pageSize: doctorsPage.pageSize,
    cities,
    specialties,
    filters: {
      city,
      specialty,
      hospital
    }
  };
};
