import type { RequestHandler } from "./$types";
import { PUBLIC_SITE_URL } from "$app/env/public";

export const GET: RequestHandler = () => {
  const body = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "",
    `Sitemap: ${PUBLIC_SITE_URL}/sitemap.xml`
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
};
