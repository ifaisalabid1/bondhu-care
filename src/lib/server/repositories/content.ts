import { and, asc, count, desc, eq } from "drizzle-orm";
import { db } from "#lib/server/db/index.js";
import {
  articles,
  doctors,
  faqs,
  hospitals,
  specialties,
  testimonials,
  treatments,
  user,
  type TipTapDoc
} from "#lib/server/db/schema/index.js";
import type { DbExecutor } from "#lib/server/repositories/system.js";

export interface ArticleWriteRecord {
  specialtyId: string | null;
  treatmentId: string | null;
  authorId: string | null;
  title: string;
  slug: string;
  excerpt: string;
  contentJson: TipTapDoc | null;
  contentHtml: string;
  contentText: string;
  coverImageKey: string | null;
  readingTimeMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  status: "draft" | "published";
  publishedAt: Date | null;
}

export interface FaqWriteRecord {
  entityType: "global" | "city" | "specialty" | "treatment" | "hospital" | "doctor";
  entityId: string | null;
  question: string;
  answerJson: TipTapDoc | null;
  answerHtml: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface TestimonialWriteRecord {
  patientName: string;
  patientCountry: string;
  hospitalId: string | null;
  doctorId: string | null;
  treatmentId: string | null;
  quote: string;
  storyJson: TipTapDoc | null;
  storyHtml: string;
  isFeatured: boolean;
  isPublished: boolean;
}

// ── Articles (Medical Guides) ───────────────────────────────────────────────

export async function findAllArticlesAdmin() {
  return db
    .select({
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      status: articles.status,
      readingTimeMinutes: articles.readingTimeMinutes,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
      authorName: user.name,
      specialtyName: specialties.name
    })
    .from(articles)
    .leftJoin(user, eq(articles.authorId, user.id))
    .leftJoin(specialties, eq(articles.specialtyId, specialties.id))
    .orderBy(desc(articles.updatedAt));
}

export async function findArticleById(id: string, exec: DbExecutor = db) {
  return exec.query.articles.findFirst({ where: eq(articles.id, id) });
}

export async function findPublishedArticles(input: {
  specialtySlug?: string;
  page: number;
  pageSize: number;
}) {
  const conditions = [eq(articles.status, "published")];
  if (input.specialtySlug) {
    conditions.push(eq(specialties.slug, input.specialtySlug));
  }
  const whereClause = and(...conditions);
  const offset = (input.page - 1) * input.pageSize;

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: articles.id,
        title: articles.title,
        slug: articles.slug,
        excerpt: articles.excerpt,
        coverImageKey: articles.coverImageKey,
        readingTimeMinutes: articles.readingTimeMinutes,
        publishedAt: articles.publishedAt,
        specialtyName: specialties.name,
        specialtySlug: specialties.slug
      })
      .from(articles)
      .leftJoin(specialties, eq(articles.specialtyId, specialties.id))
      .where(whereClause)
      .orderBy(desc(articles.publishedAt), desc(articles.createdAt))
      .limit(input.pageSize)
      .offset(offset),
    db
      .select({ total: count() })
      .from(articles)
      .leftJoin(specialties, eq(articles.specialtyId, specialties.id))
      .where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize
  };
}

export async function findPublishedArticleBySlug(slug: string) {
  const rows = await db
    .select({
      article: articles,
      authorName: user.name,
      specialtyName: specialties.name,
      specialtySlug: specialties.slug,
      treatmentName: treatments.name,
      treatmentSlug: treatments.slug
    })
    .from(articles)
    .leftJoin(user, eq(articles.authorId, user.id))
    .leftJoin(specialties, eq(articles.specialtyId, specialties.id))
    .leftJoin(treatments, eq(articles.treatmentId, treatments.id))
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);

  return rows[0] ?? null;
}

export async function findPublishedArticleSlugs() {
  return db
    .select({ slug: articles.slug, updatedAt: articles.updatedAt })
    .from(articles)
    .where(eq(articles.status, "published"));
}

export async function insertArticle(data: ArticleWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(articles).values(data).returning();
  return created;
}

export async function updateArticleById(
  id: string,
  data: Omit<ArticleWriteRecord, "authorId">,
  exec: DbExecutor = db
) {
  const [updated] = await exec.update(articles).set(data).where(eq(articles.id, id)).returning();
  return updated ?? null;
}

export async function deleteArticleById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(articles)
    .where(eq(articles.id, id))
    .returning({ id: articles.id });
  return deleted ?? null;
}

// ── FAQs ────────────────────────────────────────────────────────────────────

export async function findAllFaqsAdmin(entityType?: FaqWriteRecord["entityType"]) {
  return db
    .select()
    .from(faqs)
    .where(entityType ? eq(faqs.entityType, entityType) : undefined)
    .orderBy(asc(faqs.entityType), asc(faqs.displayOrder), desc(faqs.updatedAt));
}

export async function findFaqById(id: string, exec: DbExecutor = db) {
  return exec.query.faqs.findFirst({ where: eq(faqs.id, id) });
}

export async function findPublishedGlobalFaqs() {
  return db
    .select({
      id: faqs.id,
      question: faqs.question,
      answerHtml: faqs.answerHtml
    })
    .from(faqs)
    .where(and(eq(faqs.entityType, "global"), eq(faqs.isPublished, true)))
    .orderBy(asc(faqs.displayOrder));
}

export async function insertFaq(data: FaqWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(faqs).values(data).returning();
  return created;
}

export async function updateFaqById(id: string, data: FaqWriteRecord, exec: DbExecutor = db) {
  const [updated] = await exec.update(faqs).set(data).where(eq(faqs.id, id)).returning();
  return updated ?? null;
}

export async function deleteFaqById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec.delete(faqs).where(eq(faqs.id, id)).returning({ id: faqs.id });
  return deleted ?? null;
}

// ── Testimonials ────────────────────────────────────────────────────────────

export async function findAllTestimonialsAdmin() {
  return db
    .select({
      id: testimonials.id,
      patientName: testimonials.patientName,
      patientCountry: testimonials.patientCountry,
      quote: testimonials.quote,
      isFeatured: testimonials.isFeatured,
      isPublished: testimonials.isPublished,
      updatedAt: testimonials.updatedAt,
      hospitalName: hospitals.name,
      doctorName: doctors.name,
      treatmentName: treatments.name
    })
    .from(testimonials)
    .leftJoin(hospitals, eq(testimonials.hospitalId, hospitals.id))
    .leftJoin(doctors, eq(testimonials.doctorId, doctors.id))
    .leftJoin(treatments, eq(testimonials.treatmentId, treatments.id))
    .orderBy(desc(testimonials.updatedAt));
}

export async function findTestimonialById(id: string, exec: DbExecutor = db) {
  return exec.query.testimonials.findFirst({ where: eq(testimonials.id, id) });
}

export async function findPublishedTestimonials(
  options: {
    featuredOnly?: boolean;
    limit?: number;
  } = {}
) {
  const whereClause = options.featuredOnly
    ? and(eq(testimonials.isPublished, true), eq(testimonials.isFeatured, true))
    : eq(testimonials.isPublished, true);

  return db
    .select({
      id: testimonials.id,
      patientName: testimonials.patientName,
      patientCountry: testimonials.patientCountry,
      quote: testimonials.quote,
      hospitalName: hospitals.name,
      hospitalSlug: hospitals.slug,
      doctorName: doctors.name,
      doctorSlug: doctors.slug,
      treatmentName: treatments.name,
      treatmentSlug: treatments.slug
    })
    .from(testimonials)
    .leftJoin(hospitals, eq(testimonials.hospitalId, hospitals.id))
    .leftJoin(doctors, eq(testimonials.doctorId, doctors.id))
    .leftJoin(treatments, eq(testimonials.treatmentId, treatments.id))
    .where(whereClause)
    .orderBy(desc(testimonials.isFeatured), desc(testimonials.createdAt))
    .limit(options.limit ?? 12);
}

export async function insertTestimonial(data: TestimonialWriteRecord, exec: DbExecutor = db) {
  const [created] = await exec.insert(testimonials).values(data).returning();
  return created;
}

export async function updateTestimonialById(
  id: string,
  data: TestimonialWriteRecord,
  exec: DbExecutor = db
) {
  const [updated] = await exec
    .update(testimonials)
    .set(data)
    .where(eq(testimonials.id, id))
    .returning();
  return updated ?? null;
}

export async function deleteTestimonialById(id: string, exec: DbExecutor = db) {
  const [deleted] = await exec
    .delete(testimonials)
    .where(eq(testimonials.id, id))
    .returning({ id: testimonials.id });
  return deleted ?? null;
}
