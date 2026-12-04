import { PUBLIC_CF_IMAGES_ENABLED, PUBLIC_MEDIA_URL } from "$app/env/public";

export interface ImageTransformOptions {
  width?: number;
  height?: number;
  fit?: "scale-down" | "contain" | "cover" | "crop" | "pad";
  quality?: number | "auto";
  format?: "auto" | "webp" | "avif" | "jpeg";
  dpr?: number;
}

/**
 * Builds a public image URL from an R2 object key.
 * When `PUBLIC_CF_IMAGES_ENABLED` is true, routes through Cloudflare Image Transformations
 * (`/cdn-cgi/image/...`). Otherwise returns the direct R2 public URL.
 */
export function mediaUrl(
  key: string | null | undefined,
  options: ImageTransformOptions = {}
): string | null {
  if (!key) return null;

  const trimmed = key.trim();
  if (!trimmed) return null;

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const cleanKey = trimmed.replace(/^\/+/, "");
  if (!PUBLIC_CF_IMAGES_ENABLED) {
    return `${PUBLIC_MEDIA_URL}/${cleanKey}`;
  }

  const directives: string[] = [
    `format=${options.format ?? "auto"}`,
    `quality=${options.quality ?? "auto"}`
  ];

  if (options.width) directives.push(`width=${Math.round(options.width)}`);
  if (options.height) directives.push(`height=${Math.round(options.height)}`);
  if (options.fit) directives.push(`fit=${options.fit}`);
  if (options.dpr) directives.push(`dpr=${options.dpr}`);

  return `${PUBLIC_MEDIA_URL}/cdn-cgi/image/${directives.join(",")}/${cleanKey}`;
}

/**
 * Builds a responsive `srcset` string for `<img srcset="...">` across breakpoints.
 * Returns `undefined` when Cloudflare Image Transformations are disabled or key is empty.
 */
export function mediaSrcSet(
  key: string | null | undefined,
  widths: readonly number[],
  options: Omit<ImageTransformOptions, "width"> = {}
): string | undefined {
  if (!key || !PUBLIC_CF_IMAGES_ENABLED || widths.length === 0) return undefined;

  const entries: string[] = [];
  for (const width of widths) {
    const url = mediaUrl(key, { ...options, width });
    if (url) entries.push(`${url} ${Math.round(width)}w`);
  }

  return entries.length > 0 ? entries.join(", ") : undefined;
}
