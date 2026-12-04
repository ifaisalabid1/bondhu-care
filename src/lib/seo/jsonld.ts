import type {
  BreadcrumbList,
  FAQPage,
  Hospital,
  MedicalProcedure,
  MedicalWebPage,
  Organization,
  Physician,
  Thing,
  WebSite,
  WithContext
} from "schema-dts";
import { PUBLIC_SITE_URL } from "$app/env/public";
import { SITE_CONFIG } from "#lib/config/site.js";
import { buildCanonicalUrl } from "#lib/seo/meta.js";

export type JsonLdDocument = WithContext<Thing>;

/**
 * Serializes a JSON-LD object safely for inline `<script type="application/ld+json">` tags
 * by escaping `<` so embedded strings can never terminate the HTML script element.
 */
export function serializeJsonLd(data: JsonLdDocument | JsonLdDocument[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationJsonLd(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.name,
    url: PUBLIC_SITE_URL,
    description: SITE_CONFIG.description
  };
}

export function buildWebSiteJsonLd(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_CONFIG.name,
    url: PUBLIC_SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${PUBLIC_SITE_URL}/search?q={search_term_string}`
    }
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; pathname: string }>
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.pathname)
    }))
  };
}

export function buildHospitalJsonLd(input: {
  name: string;
  slug: string;
  description: string;
  address?: string | null;
  cityName: string;
  imageUrl?: string | null;
}): WithContext<Hospital> {
  return {
    "@context": "https://schema.org",
    "@type": "Hospital",
    name: input.name,
    url: buildCanonicalUrl(`/hospitals/${input.slug}`),
    description: input.description,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    address: {
      "@type": "PostalAddress",
      ...(input.address ? { streetAddress: input.address } : {}),
      addressLocality: input.cityName,
      addressCountry: "IN"
    }
  };
}

export function buildPhysicianJsonLd(input: {
  name: string;
  slug: string;
  description: string;
  designation: string;
  hospitalName?: string | null;
  imageUrl?: string | null;
}): WithContext<Physician> {
  return {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: input.name,
    url: buildCanonicalUrl(`/doctors/${input.slug}`),
    description: input.description,
    occupationalCategory: input.designation,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    ...(input.hospitalName
      ? {
          hospitalAffiliation: {
            "@type": "Hospital",
            name: input.hospitalName
          }
        }
      : {})
  };
}

export function buildMedicalProcedureJsonLd(input: {
  name: string;
  slug: string;
  description: string;
}): WithContext<MedicalProcedure> {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: input.name,
    url: buildCanonicalUrl(`/treatments/${input.slug}`),
    description: input.description
  };
}

export function buildMedicalArticleJsonLd(input: {
  title: string;
  slug: string;
  description: string;
  publishedAt?: Date | null;
  updatedAt?: Date | null;
  authorName?: string | null;
  imageUrl?: string | null;
}): WithContext<MedicalWebPage> {
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: input.title,
    headline: input.title,
    url: buildCanonicalUrl(`/guides/${input.slug}`),
    description: input.description,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    ...(input.publishedAt ? { datePublished: input.publishedAt.toISOString() } : {}),
    ...(input.updatedAt ? { dateModified: input.updatedAt.toISOString() } : {}),
    ...(input.authorName
      ? {
          author: {
            "@type": "Person",
            name: input.authorName
          }
        }
      : {}),
    publisher: {
      "@type": "Organization",
      name: SITE_CONFIG.name,
      url: PUBLIC_SITE_URL
    }
  };
}

export function buildFaqPageJsonLd(
  items: Array<{ question: string; answerText: string }>
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answerText
      }
    }))
  };
}
