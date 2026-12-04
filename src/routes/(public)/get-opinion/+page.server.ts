import { fail } from "@sveltejs/kit";
import * as z from "zod";
import {
  InquirySubmissionError,
  listPublicInquiryFormOptions,
  submitPublicInquiry
} from "#lib/server/services/inquiries.js";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ url }) => {
  const options = await listPublicInquiryFormOptions();

  const citySlug = url.searchParams.get("city")?.trim() ?? "";
  const specialtySlug = url.searchParams.get("specialty")?.trim() ?? "";
  const treatmentSlug = url.searchParams.get("treatment")?.trim() ?? "";
  const hospitalSlug = url.searchParams.get("hospital")?.trim() ?? "";
  const doctorSlug = url.searchParams.get("doctor")?.trim() ?? "";

  const matchedCity = options.cities.find((item) => item.slug === citySlug) ?? null;
  const matchedHospital = options.hospitals.find((item) => item.slug === hospitalSlug) ?? null;
  const matchedDoctor = options.doctors.find((item) => item.slug === doctorSlug) ?? null;
  const matchedTreatment = options.treatments.find((item) => item.slug === treatmentSlug) ?? null;
  const matchedSpecialty =
    options.specialties.find((item) => item.slug === specialtySlug) ??
    (matchedTreatment
      ? (options.specialties.find((item) => item.slug === matchedTreatment.specialtySlug) ?? null)
      : null);

  return {
    options,
    prefill: {
      preferredCityId: matchedCity?.id ?? "",
      preferredHospitalId: matchedHospital?.id ?? "",
      preferredDoctorId: matchedDoctor?.id ?? "",
      preferredSpecialtyId: matchedSpecialty?.id ?? "",
      preferredTreatmentId: matchedTreatment?.id ?? "",
      contextLabel:
        matchedDoctor?.name ??
        matchedHospital?.name ??
        matchedTreatment?.name ??
        matchedSpecialty?.name ??
        matchedCity?.name ??
        null
    },
    utm: {
      source: url.searchParams.get("utm_source")?.trim() ?? "",
      medium: url.searchParams.get("utm_medium")?.trim() ?? "",
      campaign: url.searchParams.get("utm_campaign")?.trim() ?? ""
    }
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
    const whatsappInput = readText(formData, "whatsappNumber");
    const indianState = readText(formData, "indianState");
    const intlCountry = readText(formData, "intlCountry");
    const preferredCityId = readText(formData, "preferredCityId");
    const preferredHospitalId = readText(formData, "preferredHospitalId");
    const preferredDoctorId = readText(formData, "preferredDoctorId");
    const preferredSpecialtyId = readText(formData, "preferredSpecialtyId");
    const preferredTreatmentId = readText(formData, "preferredTreatmentId");
    const visaNeeded = patientOrigin === "international" && formData.get("visaNeeded") === "on";
    const rawNotes = readText(formData, "notes");
    const consentAccepted = formData.get("consentAccepted") === "on";
    const website = readText(formData, "website");
    const turnstileToken = readText(formData, "turnstileToken");
    const utmSource = readText(formData, "utmSource");
    const utmMedium = readText(formData, "utmMedium");
    const utmCampaign = readText(formData, "utmCampaign");

    const normalizedPhone = phoneInput.startsWith("+")
      ? phoneInput
      : `${countryCode} ${phoneInput}`.trim();

    const normalizedWhatsapp = whatsappInput
      ? whatsappInput.startsWith("+")
        ? whatsappInput
        : `${countryCode} ${whatsappInput}`.trim()
      : normalizedPhone;

    const country = patientOrigin === "indian" ? "India" : intlCountry;

    const messageParts: string[] = [];
    if (patientOrigin === "indian" && indianState) {
      messageParts.push(`Patient State / City: ${indianState}, India`);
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
          whatsappNumber: normalizedWhatsapp,
          country,
          patientOrigin,
          preferredCityId: preferredCityId || undefined,
          preferredHospitalId: preferredHospitalId || undefined,
          preferredDoctorId: preferredDoctorId || undefined,
          preferredSpecialtyId: preferredSpecialtyId || undefined,
          preferredTreatmentId: preferredTreatmentId || undefined,
          message,
          sourcePage: "/get-opinion",
          utmSource: utmSource || undefined,
          utmMedium: utmMedium || undefined,
          utmCampaign: utmCampaign || undefined,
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
      const formValues = {
        patientOrigin,
        patientName,
        email,
        countryCode,
        phone: phoneInput,
        whatsappNumber: whatsappInput,
        indianState,
        intlCountry,
        preferredCityId,
        preferredHospitalId,
        preferredDoctorId,
        preferredSpecialtyId,
        preferredTreatmentId,
        visaNeeded,
        notes: rawNotes
      };

      if (err instanceof InquirySubmissionError) {
        return fail(err.status, {
          error: err.message,
          values: formValues
        });
      }

      if (err instanceof z.ZodError) {
        const flat = z.flattenError(err);
        const firstIssue = err.issues[0]?.message ?? "Please review the highlighted fields.";
        return fail(400, {
          error: firstIssue,
          fieldErrors: flat.fieldErrors,
          values: formValues
        });
      }

      throw err;
    }
  }
};
