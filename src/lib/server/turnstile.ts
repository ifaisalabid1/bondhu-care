import { TURNSTILE_SECRET_KEY } from "$app/env/private";
import { logger } from "#lib/server/logger.js";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

interface TurnstileResponse {
  success: boolean;
  "error-codes"?: string[];
}

/**
 * Verifies a Cloudflare Turnstile token against Siteverify.
 * When `TURNSTILE_SECRET_KEY` is unset (e.g., local dev), skips verification and returns `true`.
 */
export async function verifyTurnstileToken(
  token: string | null | undefined,
  remoteIp: string
): Promise<boolean> {
  if (!TURNSTILE_SECRET_KEY) {
    return true;
  }

  const trimmed = token?.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const body = new URLSearchParams({
      secret: TURNSTILE_SECRET_KEY,
      response: trimmed,
      remoteip: remoteIp
    });

    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
      logger.warn({ status: response.status }, "turnstile siteverify non-200 response");
      return false;
    }

    const result = (await response.json()) as TurnstileResponse;
    if (!result.success) {
      logger.warn({ errorCodes: result["error-codes"] }, "turnstile verification rejected");
    }
    return result.success;
  } catch (err) {
    logger.error({ err }, "turnstile verification failed");
    return false;
  }
}
