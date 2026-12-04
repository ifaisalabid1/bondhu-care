import nodemailer, { type Transporter } from "nodemailer";
import {
  MAIL_FROM,
  SMTP_HOST,
  SMTP_PASS,
  SMTP_PORT,
  SMTP_SECURE,
  SMTP_USER
} from "$app/env/private";
import { logger } from "#lib/server/logger.js";

const globalForMail = globalThis as typeof globalThis & {
  __bondhuMailTransporter?: Transporter;
};

export function getMailTransporter(): Transporter {
  if (globalForMail.__bondhuMailTransporter) {
    return globalForMail.__bondhuMailTransporter;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000
  });

  globalForMail.__bondhuMailTransporter = transporter;
  return transporter;
}

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

/** Sends a transactional email through the configured SMTP provider. */
export async function sendMail(input: SendMailInput): Promise<void> {
  const transporter = getMailTransporter();
  const safeSubject = input.subject.replace(/[\r\n]+/g, " ").trim();

  const info = await transporter.sendMail({
    from: MAIL_FROM,
    to: input.to,
    subject: safeSubject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo
  });

  logger.info({ messageId: info.messageId, to: input.to, subject: safeSubject }, "email sent");
}

/** Verifies SMTP connectivity (useful in diagnostics). */
export async function verifyMailTransporter(): Promise<boolean> {
  try {
    await getMailTransporter().verify();
    return true;
  } catch (err) {
    logger.error({ err }, "smtp verification failed");
    return false;
  }
}
