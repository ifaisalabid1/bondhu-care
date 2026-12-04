import sanitizeHtml from "sanitize-html";
import { PUBLIC_MEDIA_URL } from "$app/env/public";

const ALLOWED_TAGS = [
  "p",
  "br",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "ul",
  "ol",
  "li",
  "a",
  "code",
  "pre",
  "hr",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "img",
  "figure",
  "figcaption"
];

function isAllowedImageSrc(src: string | undefined, allowedOrigin: string): boolean {
  if (!src) return false;
  try {
    const parsed = new URL(src);
    return parsed.origin === allowedOrigin;
  } catch {
    return false;
  }
}

/**
 * Sanitizes TipTap-produced HTML with a strict semantic allowlist.
 * - Downgrades `<h1>` to `<h2>` so pages keep a single canonical `<h1>`.
 * - Drops `<img>` tags whose `src` origin does not match `allowedImageOrigin`.
 * - Strips scripts, event handlers, iframes, and unsafe URL schemes (`javascript:`, `data:`).
 */
export function sanitizeRichHtml(
  dirtyHtml: string,
  allowedImageOrigin: string = PUBLIC_MEDIA_URL
): string {
  if (!dirtyHtml.trim()) return "";

  const normalizedOrigin = new URL(allowedImageOrigin).origin;

  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"]
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https"]
    },
    allowProtocolRelative: false,
    exclusiveFilter: (frame) => {
      if (frame.tag === "img") {
        return !isAllowedImageSrc(frame.attribs.src, normalizedOrigin);
      }
      return false;
    },
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const isExternal = /^https?:\/\//i.test(href);
        if (attribs.target === "_blank" || isExternal) {
          return {
            tagName,
            attribs: {
              ...attribs,
              rel: "noopener noreferrer"
            }
          };
        }
        return { tagName, attribs };
      },
      img: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          loading: attribs.loading === "eager" ? "eager" : "lazy"
        }
      })
    }
  }).trim();
}

/**
 * Extracts normalized plain text from HTML for PostgreSQL `tsvector` indexing and excerpts.
 */
export function extractPlainText(html: string): string {
  if (!html.trim()) return "";

  const spaced = html.replace(
    /<\/(p|div|li|h[1-6]|tr|td|th|blockquote|pre|figcaption)>/gi,
    "</$1> "
  );
  const stripped = sanitizeHtml(spaced, {
    allowedTags: [],
    allowedAttributes: {}
  });

  return stripped
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Estimates reading time in whole minutes (minimum 1 minute). */
export function estimateReadingTimeMinutes(plainText: string): number {
  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
