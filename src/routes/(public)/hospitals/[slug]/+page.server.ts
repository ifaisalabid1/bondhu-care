import { error } from "@sveltejs/kit";
import { getPublishedHospitalBySlug } from "#lib/server/services/hospitals.js";
import type { PageServerLoad } from "./$types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const load: PageServerLoad = async ({ params }) => {
  const detail = await getPublishedHospitalBySlug(params.slug);
  if (!detail) {
    error(404, "Hospital not found");
  }

  return {
    ...detail,
    faqs: detail.faqs.map((faq) => ({
      ...faq,
      answerText: stripHtmlTags(faq.answerHtml)
    }))
  };
};
