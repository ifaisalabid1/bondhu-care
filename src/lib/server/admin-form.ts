import { fail, isHttpError } from "@sveltejs/kit";
import * as z from "zod";

export interface AdminActionFailure {
  message: string;
  fieldErrors?: Record<string, string[]>;
  values?: Record<string, unknown>;
}

export function parseRichJsonField(raw: FormDataEntryValue | null): unknown {
  if (typeof raw !== "string" || raw.trim().length === 0) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function parseJsonArrayField(raw: FormDataEntryValue | null): unknown[] {
  if (typeof raw !== "string" || raw.trim().length === 0) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function parseStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function parseBooleanField(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === "true" || value === "on" || value === "1";
}

export function handleAdminActionError(err: unknown, values?: Record<string, unknown>) {
  if (err instanceof z.ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = String(issue.path[0] ?? "_form");
      fieldErrors[key] ??= [];
      fieldErrors[key].push(issue.message);
    }
    const message: string = err.issues[0]?.message ?? "Please check the highlighted fields.";
    return fail(400, {
      message,
      fieldErrors,
      values
    } satisfies AdminActionFailure);
  }

  if (isHttpError(err)) {
    return fail(err.status, {
      message: err.body.message,
      values
    } satisfies AdminActionFailure);
  }

  throw err;
}
