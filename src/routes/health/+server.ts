import { json } from "@sveltejs/kit";
import { checkDbHealth } from "#lib/server/db/index.js";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async () => {
  const dbUp = await checkDbHealth();

  return json(
    {
      status: dbUp ? "ok" : "degraded",
      db: dbUp ? "up" : "down"
    },
    {
      status: dbUp ? 200 : 503,
      headers: {
        "Cache-Control": "no-store"
      }
    }
  );
};
