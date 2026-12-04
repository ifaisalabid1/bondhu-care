import type { PageServerLoad } from "./$types";
import { listInquiriesAdmin } from "#lib/server/services/inquiries.js";

export const load: PageServerLoad = async ({ locals, url }) => {
  const status = url.searchParams.get("status") ?? "all";
  const origin = url.searchParams.get("origin") ?? "all";
  const q = url.searchParams.get("q") ?? "";
  const page = Number(url.searchParams.get("page") ?? "1") || 1;

  const result = await listInquiriesAdmin(locals, { status, origin, q, page });

  return {
    result,
    filters: { status, origin, q }
  };
};
