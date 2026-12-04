import * as z from "zod";
import { STAFF_ROLES } from "#lib/permissions.js";

export const loginInputSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required").max(128)
});

export const forgotPasswordInputSchema = z.object({
  email: z.email("Enter a valid email address")
});

export const resetPasswordInputSchema = z
  .object({
    token: z.string().trim().min(1, "Reset token is missing"),
    newPassword: z.string().min(10, "Password must be at least 10 characters").max(128),
    confirmPassword: z.string().min(10).max(128)
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
  });

export const createStaffInputSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.email("Enter a valid email address").max(160),
  role: z.enum(STAFF_ROLES).default("coordinator")
});

export const updateStaffRoleInputSchema = z.object({
  userId: z.string().trim().min(1),
  role: z.enum(STAFF_ROLES)
});

export const banStaffInputSchema = z.object({
  userId: z.string().trim().min(1),
  banned: z.boolean(),
  banReason: z.string().trim().max(300).optional().default("")
});

export const resetStaffTwoFactorInputSchema = z.object({
  userId: z.string().trim().min(1)
});

export const totpCodeInputSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app")
});

export const backupCodeInputSchema = z.object({
  code: z.string().trim().min(6, "Enter a valid backup recovery code").max(64)
});

export type CreateStaffInput = z.infer<typeof createStaffInputSchema>;
