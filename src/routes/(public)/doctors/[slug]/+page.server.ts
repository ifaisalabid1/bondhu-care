import { error } from "@sveltejs/kit";
import { getPublishedDoctorBySlug } from "#lib/server/services/doctors.js";
import type { PageServerLoad } from "./$types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const load: PageServerLoad = async ({ params }) => {
  const detail = await getPublishedDoctorBySlug(params.slug);
  if (!detail) {
    error(404, "Doctor not found");
  }

  return {
    ...detail,
    faqs: detail.faqs.map((faq) => ({
      ...faq,
      answerText: stripHtmlTags(faq.answerHtml)
    }))
  };
};
