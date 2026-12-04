import type { RequestHandler } from "./$types";
import { PUBLIC_SITE_URL } from "$app/env/public";
import { findPublishedCitySlugs } from "#lib/server/repositories/cities.js";
import { findPublishedArticleSlugs } from "#lib/server/repositories/content.js";
import { findPublishedDoctorSlugs } from "#lib/server/repositories/doctors.js";
import { findPublishedHospitalSlugs } from "#lib/server/repositories/hospitals.js";
import { findPublishedSpecialtySlugs } from "#lib/server/repositories/specialties.js";
import { findPublishedTreatmentSlugs } from "#lib/server/repositories/treatments.js";

const STATIC_PUBLIC_PATHS = [
  "/",
  "/hospitals",
  "/doctors",
  "/treatments",
  "/specialties",
  "/cities",
  "/guides",
  "/how-it-works",
  "/international-patients",
  "/medical-visa",
  "/about",
  "/contact",
  "/get-opinion",
  "/privacy-policy",
  "/terms"
] as const;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderUrlEntry(path: string, updatedAt?: Date | null): string {
  const loc = escapeXml(path === "/" ? PUBLIC_SITE_URL : `${PUBLIC_SITE_URL}${path}`);
  const lastmod = updatedAt ? `<lastmod>${updatedAt.toISOString()}</lastmod>` : "";
  return `  <url><loc>${loc}</loc>${lastmod}</url>`;
}

export const GET: RequestHandler = async () => {
  const [cities, specialties, treatments, hospitals, doctors, articles] = await Promise.all([
    findPublishedCitySlugs(),
    findPublishedSpecialtySlugs(),
    findPublishedTreatmentSlugs(),
    findPublishedHospitalSlugs(),
    findPublishedDoctorSlugs(),
    findPublishedArticleSlugs()
  ]);

  const entries: string[] = [
    ...STATIC_PUBLIC_PATHS.map((path) => renderUrlEntry(path)),
    ...cities.map((c) => renderUrlEntry(`/cities/${c.slug}`, c.updatedAt)),
    ...specialties.map((s) => renderUrlEntry(`/specialties/${s.slug}`, s.updatedAt)),
    ...treatments.map((t) => renderUrlEntry(`/treatments/${t.slug}`, t.updatedAt)),
    ...hospitals.map((h) => renderUrlEntry(`/hospitals/${h.slug}`, h.updatedAt)),
    ...doctors.map((d) => renderUrlEntry(`/doctors/${d.slug}`, d.updatedAt)),
    ...articles.map((a) => renderUrlEntry(`/guides/${a.slug}`, a.updatedAt))
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
};
