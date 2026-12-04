import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  articles,
  cities,
  doctors,
  hospitals,
  specialties,
  treatments
} from "#lib/server/db/schema/index.js";

/**
 * Performs unified PostgreSQL full-text search across published hospitals, doctors,
 * treatments, specialties, and medical guides using `websearch_to_tsquery` + GIN indexes.
 */
export async function globalSearch(rawQuery: string) {
  const query = rawQuery.trim().slice(0, 120);
  if (query.length < 2) {
    return {
      query,
      hospitals: [],
      doctors: [],
      treatments: [],
      specialties: [],
      articles: [],
      totalCount: 0
    };
  }

  const tsQuery = sql`websearch_to_tsquery('english', ${query})`;

  const [hospitalResults, doctorResults, treatmentResults, specialtyResults, articleResults] =
    await Promise.all([
      db
        .select({
          id: hospitals.id,
          name: hospitals.name,
          slug: hospitals.slug,
          tagline: hospitals.tagline,
          accreditations: hospitals.accreditations,
          heroImageKey: hospitals.heroImageKey,
          cityName: cities.name,
          rank: sql<number>`ts_rank(${hospitals.searchVector}, ${tsQuery})`
        })
        .from(hospitals)
        .innerJoin(cities, eq(hospitals.cityId, cities.id))
        .where(
          and(
            eq(hospitals.isPublished, true),
            eq(cities.isPublished, true),
            sql`${hospitals.searchVector} @@ ${tsQuery}`
          )
        )
        .orderBy(desc(sql`ts_rank(${hospitals.searchVector}, ${tsQuery})`))
        .limit(10),

      db
        .select({
          id: doctors.id,
          name: doctors.name,
          slug: doctors.slug,
          designation: doctors.designation,
          experienceYears: doctors.experienceYears,
          photoKey: doctors.photoKey,
          primaryHospitalName: hospitals.name,
          rank: sql<number>`ts_rank(${doctors.searchVector}, ${tsQuery})`
        })
        .from(doctors)
        .leftJoin(hospitals, eq(doctors.primaryHospitalId, hospitals.id))
        .where(and(eq(doctors.isPublished, true), sql`${doctors.searchVector} @@ ${tsQuery}`))
        .orderBy(desc(sql`ts_rank(${doctors.searchVector}, ${tsQuery})`))
        .limit(10),

      db
        .select({
          id: treatments.id,
          name: treatments.name,
          slug: treatments.slug,
          shortDescription: treatments.shortDescription,
          specialtyName: specialties.name,
          rank: sql<number>`ts_rank(${treatments.searchVector}, ${tsQuery})`
        })
        .from(treatments)
        .innerJoin(specialties, eq(treatments.specialtyId, specialties.id))
        .where(and(eq(treatments.isPublished, true), sql`${treatments.searchVector} @@ ${tsQuery}`))
        .orderBy(desc(sql`ts_rank(${treatments.searchVector}, ${tsQuery})`))
        .limit(10),

      db
        .select({
          id: specialties.id,
          name: specialties.name,
          slug: specialties.slug,
          shortDescription: specialties.shortDescription,
          rank: sql<number>`ts_rank(${specialties.searchVector}, ${tsQuery})`
        })
        .from(specialties)
        .where(
          and(eq(specialties.isPublished, true), sql`${specialties.searchVector} @@ ${tsQuery}`)
        )
        .orderBy(desc(sql`ts_rank(${specialties.searchVector}, ${tsQuery})`))
        .limit(8),

      db
        .select({
          id: articles.id,
          title: articles.title,
          slug: articles.slug,
          excerpt: articles.excerpt,
          readingTimeMinutes: articles.readingTimeMinutes,
          rank: sql<number>`ts_rank(${articles.searchVector}, ${tsQuery})`
        })
        .from(articles)
        .where(and(eq(articles.status, "published"), sql`${articles.searchVector} @@ ${tsQuery}`))
        .orderBy(desc(sql`ts_rank(${articles.searchVector}, ${tsQuery})`))
        .limit(8)
    ]);

  const totalCount =
    hospitalResults.length +
    doctorResults.length +
    treatmentResults.length +
    specialtyResults.length +
    articleResults.length;

  return {
    query,
    hospitals: hospitalResults,
    doctors: doctorResults,
    treatments: treatmentResults,
    specialties: specialtyResults,
    articles: articleResults,
    totalCount
  };
}
