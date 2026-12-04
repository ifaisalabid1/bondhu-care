import { and, asc, count, eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import { cities, faqs, hospitals, type TipTapDoc } from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface CityWriteRecord {
  name: string;
  slug: string;
  state: string;
  shortDescription: string;
  contentJson: TipTapDoc | null;
  contentHtml: string;
  contentText: string;
  heroImageKey: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  displayOrder: number;
  isPublished: boolean;
}

export async function findAllCitiesAdmin() {
  return db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      state: cities.state,
      displayOrder: cities.displayOrder,
      isPublished: cities.isPublished,
      updatedAt: cities.updatedAt,
      hospitalCount: count(hospitals.id)
    })
    .from(cities)
    .leftJoin(hospitals, eq(hospitals.cityId, cities.id))
    .groupBy(cities.id)
    .orderBy(asc(cities.displayOrder), asc(cities.name));
}

export async function findCityOptions() {
  return db
    .select({ id: cities.id, name: cities.name, slug: cities.slug, state: cities.state })
    .from(cities)
    .orderBy(asc(cities.displayOrder), asc(cities.name));
}

export async function findCityById(id: string, exec: DbExecutor = db) {
  return exec.query.cities.findFirst({ where: eq(cities.id, id) });
}

export async function findPublishedCities() {
  return db
    .select({
      id: cities.id,
      name: cities.name,
      slug: cities.slug,
      state: cities.state,
      shortDescription: cities.shortDescription,
      heroImageKey: cities.heroImageKey,
      hospitalCount: count(hospitals.id)
    })
    .from(cities)
    .leftJoin(hospitals, and(eq(hospitals.cityId, cities.id), eq(hospitals.isPublished, true)))
    .where(eq(cities.isPublished, true))
    .groupBy(cities.id)
    .orderBy(asc(cities.displayOrder), asc(cities.name));
}

export async function findPublishedCityDetailBySlug(slug: string) {
  const city = await db.query.cities.findFirst({
    where: and(eq(cities.slug, slug), eq(cities.isPublished, true))
  });
  if (!city) return null;

  const [cityHospitals, cityFaqs] = await Promise.all([
    db
      .select({
        id: hospitals.id,
        name: hospitals.name,
        slug: hospitals.slug,
        tagline: hospitals.tagline,
        accreditations: hospitals.accreditations,
        bedCount: hospitals.bedCount,
        heroImageKey: hospitals.heroImageKey,
        logoKey: hospitals.logoKey
      })
      .from(hospitals)
      .where(and(eq(hospitals.cityId, city.id), eq(hospitals.isPublished, true)))
      .orderBy(asc(hospitals.name)),
    db
      .select({
        id: faqs.id,
        question: faqs.question,
        answerHtml: faqs.answerHtml
      })
      .from(faqs)
      .where(
        and(eq(faqs.entityType, "city"), eq(faqs.entityId, city.id), eq(faqs.isPublished, true))
      )
      .orderBy(asc(faqs.displayOrder))
  ]);

  return { city, hospitals: cityHospitals, faqs: cityFaqs };
}

export async function findPublishedCitySlugs() {
  return db
    .select({ slug: cities.slug, updatedAt: cities.updatedAt })
    .from(cities)
    .where(eq(cities.isPublished, true));
}

export async function insertCity(data: CityWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(cities).values(data).returning();
  return created;
}

export async function updateCityById(id: string, data: CityWriteRecord, exec: DbExecutor = db) {
  const [updated] = await exec.update(cities).set(data).where(eq(cities.id, id)).returning();
  return updated ?? null;
}

export async function deleteCityById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec.delete(cities).where(eq(cities.id, id)).returning({ id: cities.id });
  return deleted ?? null;
}
