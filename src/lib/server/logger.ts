import pino, { type LoggerOptions } from "pino";
import { dev } from "$app/env";
import { LOG_LEVEL } from "$app/env/private";

const options: LoggerOptions = {
  level: LOG_LEVEL,
  base: { service: "bondhu-care" },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: {
    // Emit `"level":"info"` instead of numeric levels — easier to grep and filter.
    level: (label) => ({ level: label })
  },
  redact: {
    paths: [
      "password",
      "*.password",
      "token",
      "*.token",
      "secret",
      "*.secret",
      "headers.cookie",
      "headers.authorization",
      "*.headers.cookie",
      "*.headers.authorization"
    ],
    censor: "[REDACTED]"
  }
};

/**
 * Pretty, colourised output in development; structured JSON lines in production.
 * `dev` is a build-time constant, so the pino-pretty branch is dropped from production builds.
 */
async function createLogger() {
  if (dev) {
    const { default: pretty } = await import("pino-pretty");
    return pino(
      options,
      pretty({ colorize: true, translateTime: "SYS:HH:MM:ss", ignore: "pid,hostname,service" })
    );
  }
  return pino(options);
}

export const logger = await createLogger();

export type Logger = typeof logger;
