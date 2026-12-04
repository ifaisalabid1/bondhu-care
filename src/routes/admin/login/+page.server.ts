import type { PageServerLoad } from "./$types";

function sanitizeAdminNextPath(rawNext: string | null): string {
  if (!rawNext) return "/admin";
  if (!rawNext.startsWith("/admin") || rawNext.startsWith("//")) {
    return "/admin";
  }
  return rawNext;
}

export const load: PageServerLoad = ({ url }) => {
  return {
    nextPath: sanitizeAdminNextPath(url.searchParams.get("next"))
  };
};
