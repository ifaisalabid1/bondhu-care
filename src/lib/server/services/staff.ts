import { error } from "@sveltejs/kit";
import { and, desc, eq, like } from "drizzle-orm";
import { BETTER_AUTH_URL } from "$app/env/private";
import {
  banStaffInputSchema,
  createStaffInputSchema,
  resetStaffTwoFactorInputSchema,
  updateStaffRoleInputSchema
} from "#lib/schemas/staff.js";
import { auth } from "#lib/server/auth.js";
import { requireAdmin } from "#lib/server/authz.js";
import { db } from "#lib/server/db/index.js";
import { twoFactor, user, verification } from "#lib/server/db/schema/index.js";
import { logger } from "#lib/server/logger.js";
import { recordAuditLog } from "#lib/server/services/audit.js";

export async function listStaffMembers(locals: App.Locals) {
  requireAdmin(locals);
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      banReason: user.banReason,
      emailVerified: user.emailVerified,
      twoFactorEnabled: user.twoFactorEnabled,
      createdAt: user.createdAt
    })
    .from(user)
    .orderBy(desc(user.createdAt));
}

export async function createStaffMember(
  locals: App.Locals,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireAdmin(locals);
  const input = createStaffInputSchema.parse(rawInput);

  const existing = await db.query.user.findFirst({
    where: eq(user.email, input.email.toLowerCase())
  });
  if (existing) {
    error(409, "A staff account with this email already exists.");
  }

  const created = await auth.api.createUser({
    body: {
      name: input.name,
      email: input.email.toLowerCase(),
      role: input.role
    }
  });

  if (!created?.user) {
    error(500, "Failed to create staff account.");
  }

  // Trigger Better Auth's password reset flow so the staff member sets their own password.
  await auth.api
    .requestPasswordReset({
      body: {
        email: created.user.email,
        redirectTo: `${BETTER_AUTH_URL}/admin/reset-password`
      }
    })
    .catch((err: unknown) => {
      logger.error({ err, userId: created.user.id }, "failed to send initial staff welcome reset");
    });

  await recordAuditLog({
    actorUserId: actor.id,
    action: "staff.create",
    entityType: "user",
    entityId: created.user.id,
    metadata: { email: created.user.email, role: input.role },
    ipAddress: ipAddress ?? null
  });

  return created.user;
}

export async function updateStaffMemberRole(
  locals: App.Locals,
  headers: Headers,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireAdmin(locals);
  const input = updateStaffRoleInputSchema.parse(rawInput);

  if (input.userId === actor.id) {
    error(400, "You cannot change your own role.");
  }

  const target = await db.query.user.findFirst({ where: eq(user.id, input.userId) });
  if (!target) error(404, "Staff user not found.");

  await auth.api.setRole({
    headers,
    body: {
      userId: input.userId,
      role: input.role
    }
  });

  await recordAuditLog({
    actorUserId: actor.id,
    action: "staff.role_change",
    entityType: "user",
    entityId: input.userId,
    metadata: { from: target.role, to: input.role, email: target.email },
    ipAddress: ipAddress ?? null
  });
}

export async function setStaffMemberBanStatus(
  locals: App.Locals,
  headers: Headers,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireAdmin(locals);
  const input = banStaffInputSchema.parse(rawInput);

  if (input.userId === actor.id) {
    error(400, "You cannot suspend your own account.");
  }

  const target = await db.query.user.findFirst({ where: eq(user.id, input.userId) });
  if (!target) error(404, "Staff user not found.");

  if (input.banned) {
    await auth.api.banUser({
      headers,
      body: {
        userId: input.userId,
        banReason: input.banReason || "Suspended by administrator"
      }
    });
  } else {
    await auth.api.unbanUser({
      headers,
      body: {
        userId: input.userId
      }
    });
  }

  await recordAuditLog({
    actorUserId: actor.id,
    action: input.banned ? "staff.ban" : "staff.unban",
    entityType: "user",
    entityId: input.userId,
    metadata: { email: target.email, reason: input.banReason || null },
    ipAddress: ipAddress ?? null
  });
}

export async function resetStaffTwoFactor(
  locals: App.Locals,
  rawInput: unknown,
  ipAddress?: string | null
) {
  const actor = requireAdmin(locals);
  const input = resetStaffTwoFactorInputSchema.parse(rawInput);

  if (input.userId === actor.id) {
    error(400, "Use Security & 2FA settings to disable your own authenticator.");
  }

  const target = await db.query.user.findFirst({ where: eq(user.id, input.userId) });
  if (!target) error(404, "Staff user not found.");

  await db.transaction(async (tx) => {
    await tx.delete(twoFactor).where(eq(twoFactor.userId, input.userId));
    await tx
      .delete(verification)
      .where(
        and(eq(verification.value, input.userId), like(verification.identifier, "trust-device-%"))
      );
    await tx.update(user).set({ twoFactorEnabled: false }).where(eq(user.id, input.userId));
  });

  await recordAuditLog({
    actorUserId: actor.id,
    action: "staff.two_factor_reset",
    entityType: "user",
    entityId: input.userId,
    metadata: { email: target.email },
    ipAddress: ipAddress ?? null
  });
}
