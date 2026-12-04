import { PUBLIC_SITE_URL } from "$app/env/public";
import { SITE_CONFIG } from "#lib/config/site.js";
import { mediaUrl } from "#lib/media.js";

export interface SeoMetaInput {
  title?: string | null;
  description?: string | null;
  pathname: string;
  imageKey?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: Date | string | null;
  modifiedTime?: Date | string | null;
}

export interface ResolvedSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string | null;
  type: "website" | "article";
  robots: string;
  publishedTime: string | null;
  modifiedTime: string | null;
}

function toIsoString(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

export function buildCanonicalUrl(pathname: string): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const clean = normalized === "/" ? "" : normalized.replace(/\/+$/, "");
  return `${PUBLIC_SITE_URL}${clean}`;
}

export function buildSeoMeta(input: SeoMetaInput): ResolvedSeoMeta {
  const rawTitle = input.title?.trim();
  const title = !rawTitle
    ? `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`
    : rawTitle.includes(SITE_CONFIG.name)
      ? rawTitle
      : `${rawTitle} | ${SITE_CONFIG.name}`;

  const description = input.description?.trim() || SITE_CONFIG.description;
  const canonicalUrl = buildCanonicalUrl(input.pathname);
  const imageUrl = mediaUrl(input.imageKey, { width: 1200, height: 630, fit: "cover" });

  return {
    title,
    description: description.slice(0, 165),
    canonicalUrl,
    imageUrl,
    type: input.type ?? "website",
    robots: input.noindex ? "noindex, nofollow" : "index, follow",
    publishedTime: toIsoString(input.publishedTime),
    modifiedTime: toIsoString(input.modifiedTime)
  };
}
