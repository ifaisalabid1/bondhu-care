import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, twoFactor } from "better-auth/plugins";
import { sveltekitCookies } from "better-auth/svelte-kit";
import { BETTER_AUTH_SECRET, BETTER_AUTH_URL } from "$app/env/private";
import { getRequestEvent } from "$app/server";
import { staffRoles } from "#lib/permissions.js";
import { db } from "#lib/server/db/index.js";
import * as schema from "#lib/server/db/schema/index.js";
import { logger } from "#lib/server/logger.js";
import { staffPasswordResetEmail } from "#lib/server/mail/templates.js";
import { sendMail } from "#lib/server/mail/transporter.js";

export const auth = betterAuth({
  appName: "Bondhu Care",
  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, token }) => {
      const resetUrl = `${BETTER_AUTH_URL}/admin/reset-password?token=${encodeURIComponent(token)}`;
      const email = staffPasswordResetEmail({ name: user.name, resetUrl });
      void sendMail({
        to: user.email,
        subject: email.subject,
        html: email.html,
        text: email.text
      }).catch((err: unknown) => {
        logger.error({ err, userId: user.id }, "failed to send password reset email");
      });
      return Promise.resolve();
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24
  },
  plugins: [
    admin({
      roles: staffRoles,
      defaultRole: "coordinator",
      adminRoles: ["admin"]
    }),
    twoFactor({
      issuer: "Bondhu Care"
    }),
    // Must remain last in the plugins array for SvelteKit cookie handling.
    sveltekitCookies(getRequestEvent)
  ]
});

export type AuthSession = typeof auth.$Infer.Session;
