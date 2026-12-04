import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { dev } from "$app/env";
import { DATABASE_URL } from "$app/env/private";
import { logger } from "#lib/server/logger.js";
import * as schema from "./schema/index.js";

const globalForDb = globalThis as typeof globalThis & {
  __bondhuSqlClient?: ReturnType<typeof postgres>;
  __bondhuShutdownRegistered?: boolean;
};

export const sqlClient =
  globalForDb.__bondhuSqlClient ??
  postgres(DATABASE_URL, {
    max: dev ? 5 : 20,
    idle_timeout: 20,
    connect_timeout: 10,
    max_lifetime: 60 * 30
  });

if (dev) {
  globalForDb.__bondhuSqlClient = sqlClient;
}

if (!globalForDb.__bondhuShutdownRegistered) {
  globalForDb.__bondhuShutdownRegistered = true;
  process.on("sveltekit:shutdown", (reason) => {
    logger.info({ reason }, "closing postgresql pool");
    void sqlClient.end({ timeout: 5 }).catch((err: unknown) => {
      logger.error({ err }, "error closing postgresql pool");
    });
  });
}

export const db = drizzle(sqlClient, { schema });

export type Database = typeof db;

export async function checkDbHealth(): Promise<boolean> {
  try {
    await sqlClient`SELECT 1`;
    return true;
  } catch (err) {
    logger.error({ err }, "database health check failed");
    return false;
  }
}
