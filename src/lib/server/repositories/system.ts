import { and, count, desc, eq } from "drizzle-orm";
import { db, type Database } from "#lib/server/db/index.js";
import { auditLogs, mediaAssets, slugRedirects, user } from "#lib/server/db/schema/index.js";

export type DbExecutor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

export interface CreateAuditLogRecord {
  actorUserId: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
}

export async function insertAuditLog(
  input: CreateAuditLogRecord,
  exec: DbExecutor = db
): Promise<void> {
  await exec.insert(auditLogs).values({
    actorUserId: input.actorUserId,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: input.metadata,
    ipAddress: input.ipAddress
  });
}

export async function queryAuditLogs(input: {
  action?: string;
  entityType?: string;
  page: number;
  pageSize: number;
}) {
  const conditions = [];
  if (input.action) conditions.push(eq(auditLogs.action, input.action));
  if (input.entityType) conditions.push(eq(auditLogs.entityType, input.entityType));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const offset = (input.page - 1) * input.pageSize;

  const [items, totalRows] = await Promise.all([
    db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        metadata: auditLogs.metadata,
        ipAddress: auditLogs.ipAddress,
        createdAt: auditLogs.createdAt,
        actorId: user.id,
        actorName: user.name,
        actorEmail: user.email,
        actorRole: user.role
      })
      .from(auditLogs)
      .leftJoin(user, eq(auditLogs.actorUserId, user.id))
      .where(whereClause)
      .orderBy(desc(auditLogs.createdAt))
      .limit(input.pageSize)
      .offset(offset),
    db.select({ total: count() }).from(auditLogs).where(whereClause)
  ]);

  return {
    items,
    total: Number(totalRows[0]?.total ?? 0),
    page: input.page,
    pageSize: input.pageSize
  };
}

export async function deleteSlugRedirectByFromPath(
  fromPath: string,
  exec: DbExecutor = db
): Promise<void> {
  await exec.delete(slugRedirects).where(eq(slugRedirects.fromPath, fromPath));
}

export async function repointSlugRedirects(
  oldToPath: string,
  newToPath: string,
  exec: DbExecutor = db
): Promise<void> {
  await exec
    .update(slugRedirects)
    .set({ toPath: newToPath })
    .where(eq(slugRedirects.toPath, oldToPath));
}

export async function upsertSlugRedirect(
  input: { fromPath: string; toPath: string; statusCode?: number },
  exec: DbExecutor = db
): Promise<void> {
  const statusCode = input.statusCode ?? 301;
  await exec
    .insert(slugRedirects)
    .values({
      fromPath: input.fromPath,
      toPath: input.toPath,
      statusCode
    })
    .onConflictDoUpdate({
      target: slugRedirects.fromPath,
      set: {
        toPath: input.toPath,
        statusCode
      }
    });
}

export async function insertMediaAsset(
  input: {
    r2Key: string;
    bucket: "public" | "private";
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
    altText?: string;
    uploadedByUserId?: string | null;
  },
  exec: DbExecutor = db
): Promise<void> {
  await exec
    .insert(mediaAssets)
    .values({
      r2Key: input.r2Key,
      bucket: input.bucket,
      originalFilename: input.originalFilename,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      altText: input.altText ?? "",
      uploadedByUserId: input.uploadedByUserId ?? null
    })
    .onConflictDoNothing({ target: mediaAssets.r2Key });
}
