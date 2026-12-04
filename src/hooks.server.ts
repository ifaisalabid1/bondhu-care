import { error, redirect } from "@sveltejs/kit";
import { sequence, type Handle, type HandleServerError } from "@sveltejs/kit/hooks";
import { svelteKitHandler } from "better-auth/svelte-kit";
import { eq } from "drizzle-orm";
import { building } from "$app/env";
import { STAFF_ROLES } from "#lib/permissions.js";
import { auth } from "#lib/server/auth.js";
import { db } from "#lib/server/db/index.js";
import { slugRedirects } from "#lib/server/db/schema/index.js";
import { logger } from "#lib/server/logger.js";
import { authRateLimiter } from "#lib/server/rate-limit.js";
import { normalizePath } from "#lib/server/slug.js";

const PUBLIC_ADMIN_AUTH_PATHS = new Set([
  "/admin/login",
  "/admin/forgot-password",
  "/admin/reset-password"
]);

const ADMIN_ONLY_PREFIXES = ["/admin/staff", "/admin/audit-logs"];

function isAdminOnlyPath(pathname: string): boolean {
  return ADMIN_ONLY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const requestContextHandle: Handle = async ({ event, resolve }) => {
  const startedAt = performance.now();
  event.locals.requestId = crypto.randomUUID();
  event.locals.user = null;
  event.locals.session = null;

  const response = await resolve(event);

  if (!building && !event.url.pathname.startsWith("/_app/")) {
    logger.info(
      {
        requestId: event.locals.requestId,
        method: event.request.method,
        path: event.url.pathname,
        status: response.status,
        durationMs: Math.round((performance.now() - startedAt) * 100) / 100
      },
      "request completed"
    );
  }

  return response;
};

const slugRedirectHandle: Handle = async ({ event, resolve }) => {
  if (building) {
    return resolve(event);
  }

  const method = event.request.method;
  const pathname = event.url.pathname;

  if (
    (method !== "GET" && method !== "HEAD") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_app/") ||
    pathname === "/health" ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt"
  ) {
    return resolve(event);
  }

  const normalized = normalizePath(pathname);
  const match = await db.query.slugRedirects.findFirst({
    where: eq(slugRedirects.fromPath, normalized)
  });

  if (match) {
    redirect(match.statusCode === 302 ? 302 : 301, `${match.toPath}${event.url.search}`);
  }

  return resolve(event);
};

const authAndAdminGuardHandle: Handle = async ({ event, resolve }) => {
  if (building) {
    return resolve(event);
  }

  const pathname = event.url.pathname;
  const isAuthEndpoint = pathname.startsWith("/api/auth");
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (!isAuthEndpoint && !isAdminRoute) {
    return resolve(event);
  }

  if (
    isAuthEndpoint &&
    event.request.method === "POST" &&
    (pathname.includes("/sign-in") ||
      pathname.includes("/two-factor/verify-") ||
      pathname.includes("/request-password-reset") ||
      pathname.includes("/reset-password"))
  ) {
    const rate = authRateLimiter.check(event.getClientAddress());
    if (!rate.allowed) {
      return new Response("Too many authentication attempts. Please try again later.", {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) }
      });
    }
  }

  if (isAdminRoute) {
    const session = await auth.api.getSession({
      headers: event.request.headers
    });

    if (session) {
      event.locals.session = session.session;
      event.locals.user = session.user;
    }

    const isPublicAuthPage = PUBLIC_ADMIN_AUTH_PATHS.has(pathname);

    if (!isPublicAuthPage) {
      if (!session) {
        const next = `${pathname}${event.url.search}`;
        redirect(303, `/admin/login?next=${encodeURIComponent(next)}`);
      }

      const role = session.user.role;
      const isStaff = typeof role === "string" && (STAFF_ROLES as readonly string[]).includes(role);
      if (session.user.banned || !isStaff) {
        error(403, "Forbidden");
      }

      if (isAdminOnlyPath(pathname) && role !== "admin") {
        error(403, "Admin access required");
      }
    } else if (pathname === "/admin/login" && session && !session.user.banned) {
      redirect(303, "/admin");
    }
  }

  return svelteKitHandler({ event, resolve, auth, building });
};

function applySecurityHeaders(headers: Headers, isAdmin: boolean): void {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "DENY");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  if (isAdmin) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
    if (!headers.has("Cache-Control")) {
      headers.set("Cache-Control", "no-store");
    }
  }
}

const securityHeadersHandle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  const isAdmin = event.url.pathname === "/admin" || event.url.pathname.startsWith("/admin/");

  try {
    applySecurityHeaders(response.headers, isAdmin);
    return response;
  } catch {
    // Some external responses (e.g. Response.redirect) expose immutable headers.
    const headers = new Headers(response.headers);
    applySecurityHeaders(headers, isAdmin);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
};

export const handle = sequence(
  requestContextHandle,
  slugRedirectHandle,
  authAndAdminGuardHandle,
  securityHeadersHandle
);

export const handleError: HandleServerError = ({ kind, error: err, event }) => {
  if (kind === "app" || kind === "framework") {
    return err;
  }

  logger.error(
    {
      err,
      requestId: event.locals.requestId,
      method: event.request.method,
      path: event.url.pathname
    },
    "unhandled server error"
  );

  return {
    message: "An unexpected error occurred"
  };
};
