import { relations, sql, type SQL } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { doctors, hospitals, specialties, treatments, type TipTapDoc } from "./catalog";
import { timestamps, tsvector, uuidv7Id } from "./custom-types";

export const articleStatusEnum = pgEnum("article_status", ["draft", "published"]);

export const faqEntityTypeEnum = pgEnum("faq_entity_type", [
  "global",
  "city",
  "specialty",
  "treatment",
  "hospital",
  "doctor"
]);

export const articles = pgTable(
  "articles",
  {
    id: uuidv7Id(),
    specialtyId: uuid("specialty_id").references(() => specialties.id, { onDelete: "set null" }),
    treatmentId: uuid("treatment_id").references(() => treatments.id, { onDelete: "set null" }),
    authorId: text("author_id").references(() => user.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    excerpt: text("excerpt").notNull().default(""),
    contentJson: jsonb("content_json").$type<TipTapDoc | null>(),
    contentHtml: text("content_html").notNull().default(""),
    contentText: text("content_text").notNull().default(""),
    coverImageKey: text("cover_image_key"),
    readingTimeMinutes: integer("reading_time_minutes").notNull().default(1),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: articleStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    searchVector: tsvector("search_vector")
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', coalesce(${articles.title}, '')), 'A') || setweight(to_tsvector('english', coalesce(${articles.excerpt}, '') || ' ' || coalesce(${articles.contentText}, '')), 'B')`
      ),
    ...timestamps()
  },
  (t) => [
    index("articles_search_idx").using("gin", t.searchVector),
    index("articles_status_published_at_idx").on(t.status, t.publishedAt),
    index("articles_specialty_idx").on(t.specialtyId),
    index("articles_treatment_idx").on(t.treatmentId)
  ]
);

export const faqs = pgTable(
  "faqs",
  {
    id: uuidv7Id(),
    entityType: faqEntityTypeEnum("entity_type").notNull(),
    entityId: uuid("entity_id"),
    question: text("question").notNull(),
    answerJson: jsonb("answer_json").$type<TipTapDoc | null>(),
    answerHtml: text("answer_html").notNull().default(""),
    displayOrder: integer("display_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(true),
    ...timestamps()
  },
  (t) => [
    index("faqs_entity_published_order_idx").on(
      t.entityType,
      t.entityId,
      t.isPublished,
      t.displayOrder
    )
  ]
);

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuidv7Id(),
    patientName: text("patient_name").notNull(),
    patientCountry: text("patient_country").notNull(),
    hospitalId: uuid("hospital_id").references(() => hospitals.id, { onDelete: "set null" }),
    doctorId: uuid("doctor_id").references(() => doctors.id, { onDelete: "set null" }),
    treatmentId: uuid("treatment_id").references(() => treatments.id, { onDelete: "set null" }),
    quote: text("quote").notNull(),
    storyJson: jsonb("story_json").$type<TipTapDoc | null>(),
    storyHtml: text("story_html").notNull().default(""),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    ...timestamps()
  },
  (t) => [index("testimonials_published_featured_idx").on(t.isPublished, t.isFeatured)]
);

export const articlesRelations = relations(articles, ({ one }) => ({
  specialty: one(specialties, {
    fields: [articles.specialtyId],
    references: [specialties.id]
  }),
  treatment: one(treatments, {
    fields: [articles.treatmentId],
    references: [treatments.id]
  }),
  author: one(user, {
    fields: [articles.authorId],
    references: [user.id]
  })
}));

export const testimonialsRelations = relations(testimonials, ({ one }) => ({
  hospital: one(hospitals, {
    fields: [testimonials.hospitalId],
    references: [hospitals.id]
  }),
  doctor: one(doctors, {
    fields: [testimonials.doctorId],
    references: [doctors.id]
  }),
  treatment: one(treatments, {
    fields: [testimonials.treatmentId],
    references: [treatments.id]
  })
}));
