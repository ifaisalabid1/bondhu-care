import { error } from "@sveltejs/kit";
import { getPublishedSpecialtyBySlug } from "#lib/server/services/specialties.js";
import type { PageServerLoad } from "./$types";

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const load: PageServerLoad = async ({ params }) => {
  const detail = await getPublishedSpecialtyBySlug(params.slug);
  if (!detail) {
    error(404, "Specialty not found");
  }

  return {
    ...detail,
    faqs: detail.faqs.map((faq) => ({
      ...faq,
      answerText: stripHtmlTags(faq.answerHtml)
    }))
  };
};
