import { error } from "@sveltejs/kit";
import { getPublishedTreatmentBySlug } from "#lib/server/services/treatments.js";
import type { PageServerLoad } from "./$types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const load: PageServerLoad = async ({ params }) => {
  const detail = await getPublishedTreatmentBySlug(params.slug);
  if (!detail) {
    error(404, "Treatment not found");
  }

  return {
    ...detail,
    faqs: detail.faqs.map((faq) => ({
      ...faq,
      answerText: stripHtmlTags(faq.answerHtml)
    }))
  };
};
