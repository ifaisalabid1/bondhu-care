import type { PageServerLoad } from "./$types";
import { listAuditLogs } from "#lib/server/services/audit.js";

export const load: PageServerLoad = async ({ locals, url }) => {
  const action = url.searchParams.get("action") ?? "";
  const entityType = url.searchParams.get("entityType") ?? "";
  const page = Number(url.searchParams.get("page") ?? "1") || 1;

  const result = await listAuditLogs(locals, {
    action: action || undefined,
    entityType: entityType || undefined,
    page
  });

  return {
    result,
    filters: { action, entityType }
  };
};
