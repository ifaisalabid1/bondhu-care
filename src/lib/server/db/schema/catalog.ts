import { relations, sql, type SQL } from "drizzle-orm";
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  uuid
} from "drizzle-orm/pg-core";
import { timestamps, tsvector, uuidv7Id } from "./custom-types";

export interface TipTapDoc {
  type: string;
  content?: unknown[];
  [key: string]: unknown;
}

export interface GalleryImage {
  key: string;
  alt: string;
}

export const cities = pgTable(
  "cities",
  {
    id: uuidv7Id(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    state: text("state").notNull(),
    shortDescription: text("short_description").notNull().default(""),
    contentJson: jsonb("content_json").$type<TipTapDoc | null>(),
    contentHtml: text("content_html").notNull().default(""),
    contentText: text("content_text").notNull().default(""),
    heroImageKey: text("hero_image_key"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    displayOrder: integer("display_order").notNull().default(0),
    isPublished: boolean("is_published").notNull().default(false),
    ...timestamps()
  },
  (t) => [index("cities_published_order_idx").on(t.isPublished, t.displayOrder)]
);

export const specialties = pgTable(
  "specialties",
  {
    id: uuidv7Id(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description").notNull().default(""),
    contentJson: jsonb("content_json").$type<TipTapDoc | null>(),
    contentHtml: text("content_html").notNull().default(""),
    contentText: text("content_text").notNull().default(""),
    iconName: text("icon_name"),
    heroImageKey: text("hero_image_key"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    displayOrder: integer("display_order").notNull().default(0),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    searchVector: tsvector("search_vector")
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', coalesce(${specialties.name}, '')), 'A') || setweight(to_tsvector('english', coalesce(${specialties.shortDescription}, '') || ' ' || coalesce(${specialties.contentText}, '')), 'B')`
      ),
    ...timestamps()
  },
  (t) => [
    index("specialties_search_idx").using("gin", t.searchVector),
    index("specialties_published_featured_idx").on(t.isPublished, t.isFeatured, t.displayOrder)
  ]
);

export const treatments = pgTable(
  "treatments",
  {
    id: uuidv7Id(),
    specialtyId: uuid("specialty_id")
      .notNull()
      .references(() => specialties.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description").notNull().default(""),
    contentJson: jsonb("content_json").$type<TipTapDoc | null>(),
    contentHtml: text("content_html").notNull().default(""),
    contentText: text("content_text").notNull().default(""),
    typicalHospitalStay: text("typical_hospital_stay"),
    typicalRecoveryTime: text("typical_recovery_time"),
    heroImageKey: text("hero_image_key"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    searchVector: tsvector("search_vector")
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', coalesce(${treatments.name}, '')), 'A') || setweight(to_tsvector('english', coalesce(${treatments.shortDescription}, '') || ' ' || coalesce(${treatments.contentText}, '')), 'B')`
      ),
    ...timestamps()
  },
  (t) => [
    index("treatments_search_idx").using("gin", t.searchVector),
    index("treatments_specialty_published_idx").on(t.specialtyId, t.isPublished),
    index("treatments_published_featured_idx").on(t.isPublished, t.isFeatured)
  ]
);

export const hospitals = pgTable(
  "hospitals",
  {
    id: uuidv7Id(),
    cityId: uuid("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    tagline: text("tagline").notNull().default(""),
    contentJson: jsonb("content_json").$type<TipTapDoc | null>(),
    contentHtml: text("content_html").notNull().default(""),
    contentText: text("content_text").notNull().default(""),
    address: text("address").notNull().default(""),
    pincode: text("pincode"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    establishedYear: integer("established_year"),
    bedCount: integer("bed_count"),
    icuBedCount: integer("icu_bed_count"),
    accreditations: text("accreditations")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    airportDistanceKm: integer("airport_distance_km"),
    logoKey: text("logo_key"),
    heroImageKey: text("hero_image_key"),
    galleryKeys: jsonb("gallery_keys").$type<GalleryImage[]>().notNull().default([]),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    searchVector: tsvector("search_vector")
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', coalesce(${hospitals.name}, '') || ' ' || coalesce(${hospitals.tagline}, '')), 'A') || setweight(to_tsvector('english', coalesce(${hospitals.contentText}, '')), 'B')`
      ),
    ...timestamps()
  },
  (t) => [
    index("hospitals_search_idx").using("gin", t.searchVector),
    index("hospitals_city_published_idx").on(t.cityId, t.isPublished),
    index("hospitals_published_featured_idx").on(t.isPublished, t.isFeatured)
  ]
);

export const doctors = pgTable(
  "doctors",
  {
    id: uuidv7Id(),
    primaryHospitalId: uuid("primary_hospital_id").references(() => hospitals.id, {
      onDelete: "set null"
    }),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    designation: text("designation").notNull().default(""),
    qualifications: text("qualifications").notNull().default(""),
    experienceYears: integer("experience_years"),
    languagesSpoken: text("languages_spoken")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    bioJson: jsonb("bio_json").$type<TipTapDoc | null>(),
    bioHtml: text("bio_html").notNull().default(""),
    bioText: text("bio_text").notNull().default(""),
    photoKey: text("photo_key"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(false),
    searchVector: tsvector("search_vector")
      .notNull()
      .generatedAlwaysAs(
        (): SQL =>
          sql`setweight(to_tsvector('english', coalesce(${doctors.name}, '') || ' ' || coalesce(${doctors.designation}, '')), 'A') || setweight(to_tsvector('english', coalesce(${doctors.qualifications}, '') || ' ' || coalesce(${doctors.bioText}, '')), 'B')`
      ),
    ...timestamps()
  },
  (t) => [
    index("doctors_search_idx").using("gin", t.searchVector),
    index("doctors_primary_hospital_published_idx").on(t.primaryHospitalId, t.isPublished),
    index("doctors_published_featured_idx").on(t.isPublished, t.isFeatured)
  ]
);

export const hospitalSpecialties = pgTable(
  "hospital_specialties",
  {
    hospitalId: uuid("hospital_id")
      .notNull()
      .references(() => hospitals.id, { onDelete: "cascade" }),
    specialtyId: uuid("specialty_id")
      .notNull()
      .references(() => specialties.id, { onDelete: "cascade" })
  },
  (t) => [
    primaryKey({ columns: [t.hospitalId, t.specialtyId] }),
    index("hospital_specialties_specialty_idx").on(t.specialtyId)
  ]
);

export const hospitalTreatments = pgTable(
  "hospital_treatments",
  {
    hospitalId: uuid("hospital_id")
      .notNull()
      .references(() => hospitals.id, { onDelete: "cascade" }),
    treatmentId: uuid("treatment_id")
      .notNull()
      .references(() => treatments.id, { onDelete: "cascade" })
  },
  (t) => [
    primaryKey({ columns: [t.hospitalId, t.treatmentId] }),
    index("hospital_treatments_treatment_idx").on(t.treatmentId)
  ]
);

export const doctorSpecialties = pgTable(
  "doctor_specialties",
  {
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    specialtyId: uuid("specialty_id")
      .notNull()
      .references(() => specialties.id, { onDelete: "cascade" })
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.specialtyId] }),
    index("doctor_specialties_specialty_idx").on(t.specialtyId)
  ]
);

export const doctorTreatments = pgTable(
  "doctor_treatments",
  {
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    treatmentId: uuid("treatment_id")
      .notNull()
      .references(() => treatments.id, { onDelete: "cascade" })
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.treatmentId] }),
    index("doctor_treatments_treatment_idx").on(t.treatmentId)
  ]
);

export const doctorHospitals = pgTable(
  "doctor_hospitals",
  {
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "cascade" }),
    hospitalId: uuid("hospital_id")
      .notNull()
      .references(() => hospitals.id, { onDelete: "cascade" }),
    isPrimary: boolean("is_primary").notNull().default(false)
  },
  (t) => [
    primaryKey({ columns: [t.doctorId, t.hospitalId] }),
    index("doctor_hospitals_hospital_idx").on(t.hospitalId)
  ]
);

export const citiesRelations = relations(cities, ({ many }) => ({
  hospitals: many(hospitals)
}));

export const specialtiesRelations = relations(specialties, ({ many }) => ({
  treatments: many(treatments),
  hospitalSpecialties: many(hospitalSpecialties),
  doctorSpecialties: many(doctorSpecialties)
}));

export const treatmentsRelations = relations(treatments, ({ one, many }) => ({
  specialty: one(specialties, {
    fields: [treatments.specialtyId],
    references: [specialties.id]
  }),
  hospitalTreatments: many(hospitalTreatments),
  doctorTreatments: many(doctorTreatments)
}));

export const hospitalsRelations = relations(hospitals, ({ one, many }) => ({
  city: one(cities, {
    fields: [hospitals.cityId],
    references: [cities.id]
  }),
  primaryDoctors: many(doctors),
  hospitalSpecialties: many(hospitalSpecialties),
  hospitalTreatments: many(hospitalTreatments),
  doctorHospitals: many(doctorHospitals)
}));

export const doctorsRelations = relations(doctors, ({ one, many }) => ({
  primaryHospital: one(hospitals, {
    fields: [doctors.primaryHospitalId],
    references: [hospitals.id]
  }),
  doctorSpecialties: many(doctorSpecialties),
  doctorTreatments: many(doctorTreatments),
  doctorHospitals: many(doctorHospitals)
}));

export const hospitalSpecialtiesRelations = relations(hospitalSpecialties, ({ one }) => ({
  hospital: one(hospitals, {
    fields: [hospitalSpecialties.hospitalId],
    references: [hospitals.id]
  }),
  specialty: one(specialties, {
    fields: [hospitalSpecialties.specialtyId],
    references: [specialties.id]
  })
}));

export const hospitalTreatmentsRelations = relations(hospitalTreatments, ({ one }) => ({
  hospital: one(hospitals, {
    fields: [hospitalTreatments.hospitalId],
    references: [hospitals.id]
  }),
  treatment: one(treatments, {
    fields: [hospitalTreatments.treatmentId],
    references: [treatments.id]
  })
}));

export const doctorSpecialtiesRelations = relations(doctorSpecialties, ({ one }) => ({
  doctor: one(doctors, {
    fields: [doctorSpecialties.doctorId],
    references: [doctors.id]
  }),
  specialty: one(specialties, {
    fields: [doctorSpecialties.specialtyId],
    references: [specialties.id]
  })
}));

export const doctorTreatmentsRelations = relations(doctorTreatments, ({ one }) => ({
  doctor: one(doctors, {
    fields: [doctorTreatments.doctorId],
    references: [doctors.id]
  }),
  treatment: one(treatments, {
    fields: [doctorTreatments.treatmentId],
    references: [treatments.id]
  })
}));

export const doctorHospitalsRelations = relations(doctorHospitals, ({ one }) => ({
  doctor: one(doctors, {
    fields: [doctorHospitals.doctorId],
    references: [doctors.id]
  }),
  hospital: one(hospitals, {
    fields: [doctorHospitals.hospitalId],
    references: [hospitals.id]
  })
}));
