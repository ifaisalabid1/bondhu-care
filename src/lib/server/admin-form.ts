import { fail, isHttpError } from "@sveltejs/kit";
import * as z from "zod";
import { listCityOptionsAdmin } from "#lib/server/services/cities.js";
import { listDoctorOptionsAdmin } from "#lib/server/services/doctors.js";
import { listHospitalOptionsAdmin } from "#lib/server/services/hospitals.js";
import { listSpecialtyOptionsAdmin } from "#lib/server/services/specialties.js";
import { listTreatmentOptionsAdmin } from "#lib/server/services/treatments.js";

export async function loadFaqTargets(locals: App.Locals) {
  const [city, specialty, treatment, hospital, doctor] = await Promise.all([
    listCityOptionsAdmin(locals),
    listSpecialtyOptionsAdmin(locals),
    listTreatmentOptionsAdmin(locals),
    listHospitalOptionsAdmin(locals),
    listDoctorOptionsAdmin(locals)
  ]);
  return { city, specialty, treatment, hospital, doctor };
}

export interface AdminActionFailure {
  message: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, unknown>;
}

export function parseRichJsonField(raw: FormDataEntryValue | null): unknown {
  if (typeof raw !== "string" || raw.trim().length === 0) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function parseJsonArrayField(raw: FormDataEntryValue | null): unknown[] {
  if (typeof raw !== "string" || raw.trim().length === 0) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function parseBooleanField(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "true" || value === "on" || value === "1";
}

export function parseHospitalFormData(formData: FormData) {
  return {
    cityId: formData.get("cityId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    tagline: formData.get("tagline"),
    contentJson: parseRichJsonField(formData.get("contentJson")),
    contentHtml: formData.get("contentHtml"),
    address: formData.get("address"),
    pincode: formData.get("pincode"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    establishedYear: formData.get("establishedYear"),
    bedCount: formData.get("bedCount"),
    icuBedCount: formData.get("icuBedCount"),
    accreditations: parseJsonArrayField(formData.get("accreditations")),
    airportDistanceKm: formData.get("airportDistanceKm"),
    logoKey: formData.get("logoKey"),
    heroImageKey: formData.get("heroImageKey"),
    galleryKeys: parseJsonArrayField(formData.get("galleryKeys")),
    specialtyIds: parseJsonArrayField(formData.get("specialtyIds")),
    treatmentIds: parseJsonArrayField(formData.get("treatmentIds")),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    isFeatured: parseBooleanField(formData, "isFeatured"),
    isPublished: parseBooleanField(formData, "isPublished")
  };
}

export function parseDoctorFormData(formData: FormData) {
  return {
    primaryHospitalId: formData.get("primaryHospitalId"),
    name: formData.get("name"),
    slug: formData.get("slug"),
    designation: formData.get("designation"),
    qualifications: formData.get("qualifications"),
    experienceYears: formData.get("experienceYears"),
    languagesSpoken: parseJsonArrayField(formData.get("languagesSpoken")),
    contentJson: parseRichJsonField(formData.get("contentJson")),
    contentHtml: formData.get("contentHtml"),
    photoKey: formData.get("photoKey"),
    hospitalIds: parseJsonArrayField(formData.get("hospitalIds")),
    specialtyIds: parseJsonArrayField(formData.get("specialtyIds")),
    treatmentIds: parseJsonArrayField(formData.get("treatmentIds")),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    isFeatured: parseBooleanField(formData, "isFeatured"),
    isPublished: parseBooleanField(formData, "isPublished")
  };
}

export function parseArticleFormData(formData: FormData) {
  return {
    specialtyId: formData.get("specialtyId"),
    treatmentId: formData.get("treatmentId"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    coverImageKey: formData.get("coverImageKey"),
    contentJson: parseRichJsonField(formData.get("contentJson")),
    contentHtml: formData.get("contentHtml"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription"),
    status: formData.get("status")
  };
}

export function parseFaqFormData(formData: FormData) {
  return {
    entityType: formData.get("entityType"),
    entityId: formData.get("entityId"),
    question: formData.get("question"),
    answerJson: parseRichJsonField(formData.get("answerJson")),
    answerHtml: formData.get("answerHtml"),
    displayOrder: formData.get("displayOrder"),
    isPublished: parseBooleanField(formData, "isPublished")
  };
}

export function parseTestimonialFormData(formData: FormData) {
  return {
    patientName: formData.get("patientName"),
    patientCountry: formData.get("patientCountry"),
    hospitalId: formData.get("hospitalId"),
    doctorId: formData.get("doctorId"),
    treatmentId: formData.get("treatmentId"),
    quote: formData.get("quote"),
    storyJson: parseRichJsonField(formData.get("storyJson")),
    storyHtml: formData.get("storyHtml"),
    isFeatured: parseBooleanField(formData, "isFeatured"),
    isPublished: parseBooleanField(formData, "isPublished")
  };
}

export function handleAdminActionError(err: unknown, values?: Record<string, unknown>) {
  if (err instanceof z.ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = String(issue.path[0] ?? "_form");
      fieldErrors[key] ??= [];
      fieldErrors[key].push(issue.message);
    }
    const message: string = err.issues[0]?.message ?? "Please check the highlighted fields.";
    return fail(400, {
      message,
      fieldErrors,
      values
    } satisfies AdminActionFailure);
  }

  if (isHttpError(err)) {
    return fail(err.status, {
      message: err.body.message,
      values
    } satisfies AdminActionFailure);
  }

  throw err;
}
