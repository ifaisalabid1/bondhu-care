import {
  deleteSlugRedirectByFromPath,
  repointSlugRedirects,
  upsertSlugRedirect,
  type DbExecutor
} from "#lib/server/repositories/system.js";
import { normalizePath } from "#lib/server/slug.js";

/**
 * Records a 301 redirect when an entity's public path changes, while collapsing chains
 * (`a -> b`, then `b -> c` becomes `a -> c`) and breaking reverse loops (`c -> a` removes `a -> ...`).
 */
export async function recordSlugChange(
  exec: DbExecutor,
  rawOldPath: string,
  rawNewPath: string
): Promise<void> {
  const oldPath = normalizePath(rawOldPath);
  const newPath = normalizePath(rawNewPath);

  if (oldPath === newPath) {
    return;
  }

  // If an entity is renamed back to a previously redirected path, delete the stale outgoing rule.
  await deleteSlugRedirectByFromPath(newPath, exec);
  // Collapse chains so older links jump straight to the latest canonical URL in one hop.
  await repointSlugRedirects(oldPath, newPath, exec);
  await upsertSlugRedirect({ fromPath: oldPath, toPath: newPath, statusCode: 301 }, exec);
}
