import { relations } from "drizzle-orm";
import { index, integer, jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";
import { uuidv7Id } from "./custom-types";

export const mediaBucketEnum = pgEnum("media_bucket", ["public", "private"]);

export const slugRedirects = pgTable("slug_redirects", {
  id: uuidv7Id(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  statusCode: integer("status_code").notNull().default(301),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuidv7Id(),
    r2Key: text("r2_key").notNull().unique(),
    bucket: mediaBucketEnum("bucket").notNull(),
    originalFilename: text("original_filename").notNull(),
    mimeType: text("mime_type").notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    altText: text("alt_text").notNull().default(""),
    uploadedByUserId: text("uploaded_by_user_id").references(() => user.id, {
      onDelete: "set null"
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [index("media_assets_bucket_created_idx").on(t.bucket, t.createdAt)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuidv7Id(),
    actorUserId: text("actor_user_id").references(() => user.id, { onDelete: "set null" }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown> | null>(),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (t) => [
    index("audit_logs_action_created_idx").on(t.action, t.createdAt),
    index("audit_logs_entity_idx").on(t.entityType, t.entityId)
  ]
);

export const mediaAssetsRelations = relations(mediaAssets, ({ one }) => ({
  uploadedBy: one(user, {
    fields: [mediaAssets.uploadedByUserId],
    references: [user.id]
  })
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  actor: one(user, {
    fields: [auditLogs.actorUserId],
    references: [user.id]
  })
}));
