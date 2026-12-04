import { SITE_CONFIG } from "#lib/config/site.js";
import { paginationQuerySchema } from "#lib/schemas/common.js";
import { requireAdmin } from "#lib/server/authz.js";
import {
  insertAuditLog,
  queryAuditLogs,
  type DbExecutor
} from "#lib/server/repositories/system.js";

export interface RecordAuditInput {
  actorUserId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

export async function recordAuditLog(input: RecordAuditInput, exec?: DbExecutor): Promise<void> {
  await insertAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata ?? null,
      ipAddress: input.ipAddress ?? null
    },
    exec
  );
}

export async function listAuditLogs(
  locals: App.Locals,
  filters: { action?: string; entityType?: string; page?: number; pageSize?: number } = {}
) {
  requireAdmin(locals);
  const pagination = paginationQuerySchema.parse({
    page: filters.page,
    pageSize: filters.pageSize ?? SITE_CONFIG.adminPageSize
  });

  return queryAuditLogs({
    action: filters.action?.trim() || undefined,
    entityType: filters.entityType?.trim() || undefined,
    page: pagination.page,
    pageSize: pagination.pageSize
  });
}
