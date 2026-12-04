import { fail } from "@sveltejs/kit";
import * as z from "zod";
import { listPublishedArticles } from "#lib/server/services/articles.js";
import { listPublishedCities } from "#lib/server/services/cities.js";
import { listFeaturedDoctors } from "#lib/server/services/doctors.js";
import { listPublishedGlobalFaqs } from "#lib/server/services/faqs.js";
import { listFeaturedHospitals } from "#lib/server/services/hospitals.js";
import { InquirySubmissionError, submitPublicInquiry } from "#lib/server/services/inquiries.js";
import { listPublishedSpecialties } from "#lib/server/services/specialties.js";
import { listPublishedTestimonials } from "#lib/server/services/testimonials.js";
import type { Actions, PageServerLoad } from "./$types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const load: PageServerLoad = async () => {
  const [specialties, cities, hospitalsPage, doctorsPage, articlesPage, faqs, testimonials] =
    await Promise.all([
      listPublishedSpecialties(),
      listPublishedCities(),
      listFeaturedHospitals(12),
      listFeaturedDoctors(6),
      listPublishedArticles({ page: 1 }),
      listPublishedGlobalFaqs(),
      listPublishedTestimonials({ featuredOnly: true, limit: 6 })
    ]);

  return {
    specialties,
    cities,
    hospitals: hospitalsPage.items,
    doctors: doctorsPage.items,
    guides: articlesPage.items.slice(0, 3),
    faqs: faqs.map((faq) => ({
      ...faq,
      answerText: stripHtmlTags(faq.answerHtml)
    })),
    testimonials
  };
};

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export const actions: Actions = {
  default: async ({ request, getClientAddress }) => {
    const formData = await request.formData();

    const patientOriginRaw = readText(formData, "patientOrigin");
    const patientOrigin = patientOriginRaw === "international" ? "international" : "indian";
    const patientName = readText(formData, "patientName");
    const email = readText(formData, "email");
    const countryCode = readText(formData, "countryCode") || "+91";
    const phoneInput = readText(formData, "phone");
    const location = readText(formData, "location");
    const preferredSpecialtyId = readText(formData, "preferredSpecialtyId");
    const preferredHospitalId = readText(formData, "preferredHospitalId");
    const preferredDoctorId = readText(formData, "preferredDoctorId");
    const visaNeeded = patientOrigin === "international" && formData.get("visaNeeded") === "on";
    const rawNotes = readText(formData, "notes");
    const consentAccepted = formData.get("consentAccepted") === "on";
    const website = readText(formData, "website");
    const turnstileToken = readText(formData, "turnstileToken");

    const normalizedPhone = phoneInput.startsWith("+")
      ? phoneInput
      : `${countryCode} ${phoneInput}`.trim();

    const country = patientOrigin === "indian" ? "India" : location;

    const messageParts: string[] = [];
    if (patientOrigin === "indian" && location) {
      messageParts.push(`Patient Location: ${location}, India`);
    }
    if (visaNeeded) {
      messageParts.push("Requested: Official Medical Visa Invitation Letter (VIL)");
    }
    if (rawNotes) {
      messageParts.push(rawNotes);
    }
    const message = messageParts.join("\n");

    const files = formData
      .getAll("reports")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    try {
      const result = await submitPublicInquiry({
        rawInput: {
          patientName,
          email,
          phone: normalizedPhone,
          whatsappNumber: normalizedPhone,
          country,
          patientOrigin,
          preferredSpecialtyId: preferredSpecialtyId || undefined,
          preferredHospitalId: preferredHospitalId || undefined,
          preferredDoctorId: preferredDoctorId || undefined,
          message,
          sourcePage: "/",
          consentAccepted,
          website,
          turnstileToken
        },
        files,
        clientIp: getClientAddress()
      });

      return {
        success: true,
        referenceCode: result.referenceCode,
        attachmentCount: result.attachmentCount
      };
    } catch (err) {
      if (err instanceof InquirySubmissionError) {
        return fail(err.status, {
          error: err.message,
          values: {
            patientOrigin,
            patientName,
            email,
            countryCode,
            phone: phoneInput,
            location,
            preferredSpecialtyId,
            preferredHospitalId,
            preferredDoctorId,
            visaNeeded,
            notes: rawNotes
          }
        });
      }

      if (err instanceof z.ZodError) {
        const flat = z.flattenError(err);
        const firstIssue = err.issues[0]?.message ?? "Please review the highlighted form fields.";
        return fail(400, {
          error: firstIssue,
          fieldErrors: flat.fieldErrors,
          values: {
            patientOrigin,
            patientName,
            email,
            countryCode,
            phone: phoneInput,
            location,
            preferredSpecialtyId,
            preferredHospitalId,
            preferredDoctorId,
            visaNeeded,
            notes: rawNotes
          }
        });
      }

      throw err;
    }
  }
};
