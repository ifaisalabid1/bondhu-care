import { defineEnvVars } from "@sveltejs/kit/env";
import * as z from "zod";

/** Treats unset or blank values as `undefined` so optional secrets can be left empty in `.env`. */
const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

/** Absolute URL without a trailing slash, so callers can safely append paths. */
const baseUrl = z.url({ protocol: /^https?$/ }).transform((value) => value.replace(/\/+$/, ""));

/** R2 bucket names: 3–63 chars, lowercase letters, digits and hyphens. */
const bucketName = z.string().regex(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/, "Invalid R2 bucket name");

export const variables = defineEnvVars({
  // ── Database ────────────────────────────────────────────────────────────
  DATABASE_URL: {
    description: "PostgreSQL connection string.",
    schema: z.url({ protocol: /^postgres(ql)?$/ })
  },

  // ── Auth ────────────────────────────────────────────────────────────────
  BETTER_AUTH_SECRET: {
    description: "Secret used by Better Auth to sign sessions (min 32 chars).",
    schema: z.string().min(32)
  },
  BETTER_AUTH_URL: {
    description: "Public base URL of the app, used by Better Auth.",
    schema: baseUrl
  },

  // ── Cloudflare R2 ───────────────────────────────────────────────────────
  R2_ACCOUNT_ID: {
    description: "Cloudflare account ID that owns the R2 buckets.",
    schema: z.string().regex(/^[a-f0-9]{32}$/, "Invalid Cloudflare account ID")
  },
  R2_ACCESS_KEY_ID: {
    description: "R2 API token access key ID.",
    schema: z.string().min(1)
  },
  R2_SECRET_ACCESS_KEY: {
    description: "R2 API token secret access key.",
    schema: z.string().min(1)
  },
  R2_PUBLIC_BUCKET: {
    description: "R2 bucket for public media (served through PUBLIC_MEDIA_URL).",
    schema: bucketName
  },
  R2_PRIVATE_BUCKET: {
    description: "R2 bucket for private patient medical reports. Never public.",
    schema: bucketName
  },

  // ── Email (SMTP via Nodemailer) ─────────────────────────────────────────
  SMTP_HOST: {
    description: "SMTP server host (Mailpit locally).",
    schema: z.string().min(1)
  },
  SMTP_PORT: {
    description: "SMTP server port.",
    schema: z
      .string()
      .regex(/^\d+$/, "SMTP_PORT must be a number")
      .transform(Number)
      .pipe(z.int().min(1).max(65_535))
  },
  SMTP_SECURE: {
    description: "Use implicit TLS (true for port 465, false for STARTTLS/plain).",
    schema: z.stringbool().default(false)
  },
  SMTP_USER: {
    description: "SMTP username (leave empty for Mailpit).",
    schema: optionalString
  },
  SMTP_PASS: {
    description: "SMTP password (leave empty for Mailpit).",
    schema: optionalString
  },
  MAIL_FROM: {
    description: 'Default From header, e.g. "Bondhu Care <no-reply@example.com>".',
    schema: z.string().min(3)
  },
  INQUIRY_NOTIFY_EMAIL: {
    description: "Team inbox that receives new patient inquiry alerts.",
    schema: z.email()
  },

  // ── Anti-abuse ──────────────────────────────────────────────────────────
  TURNSTILE_SECRET_KEY: {
    description: "Cloudflare Turnstile secret. Leave empty to disable verification locally.",
    schema: optionalString
  },

  // ── Observability ───────────────────────────────────────────────────────
  LOG_LEVEL: {
    description: "Pino log level.",
    schema: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info")
  },

  // ── Public (exposed to the browser) ─────────────────────────────────────
  PUBLIC_SITE_URL: {
    public: true,
    description: "Canonical public origin, e.g. https://bondhucare.com.",
    schema: baseUrl
  },
  PUBLIC_MEDIA_URL: {
    public: true,
    description: "Public origin serving the R2 media bucket, e.g. https://media.bondhucare.com.",
    schema: baseUrl
  },
  PUBLIC_CF_IMAGES_ENABLED: {
    public: true,
    description: "Serve images through Cloudflare Image Transformations (/cdn-cgi/image).",
    schema: z.stringbool().default(false)
  },
  PUBLIC_WHATSAPP_NUMBER: {
    public: true,
    description: 'WhatsApp number in international format without "+", e.g. 919876543210.',
    schema: z.string().regex(/^\d{10,15}$/, "Use digits only, including country code")
  },
  PUBLIC_TURNSTILE_SITE_KEY: {
    public: true,
    description: "Cloudflare Turnstile site key. Leave empty to disable the widget locally.",
    schema: optionalString
  }
});
