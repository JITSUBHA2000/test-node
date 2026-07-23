/**
 * Auth Validators (Zod)
 * All validation schemas for authentication routes.
 * Never validate inside controllers — use these with the validate() middleware.
 */

import { z } from "zod";

// ─── Password Rules ───────────────────────────────────────────────────────────

const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

// ─── 1. Register ─────────────────────────────────────────────────────────────

export const registerSchema = z
    .object({
        name: z.string().min(1, "Name is required").trim(),
        email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
        password: passwordSchema,
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// ─── 2. Verify Email ─────────────────────────────────────────────────────────

export const verifyEmailSchema = z.object({
    email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
    otp: z.coerce.string().length(6, "OTP must be exactly 6 digits").regex(/^\d{6}$/, "OTP must be numeric"),
});

// ─── 3. Resend OTP ───────────────────────────────────────────────────────────

export const resendOtpSchema = z.object({
    email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
});

// ─── 4. Login ────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
    email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
    password: z.string().min(1, "Password is required"),
});

// ─── 5. Forgot Password ──────────────────────────────────────────────────────

export const forgotPasswordSchema = z.object({
    email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
});

// ─── 6. Verify Reset OTP ─────────────────────────────────────────────────────

export const verifyResetOtpSchema = z.object({
    email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
    otp: z.coerce.string().length(6, "OTP must be exactly 6 digits").regex(/^\d{6}$/, "OTP must be numeric"),
});

// ─── 7. Reset Password ───────────────────────────────────────────────────────

export const resetPasswordSchema = z
    .object({
        email: z.string().email("Please provide a valid email address").toLowerCase().trim(),
        otp: z.coerce.string().length(6, "OTP must be exactly 6 digits").regex(/^\d{6}$/, "OTP must be numeric"),
        newPassword: passwordSchema,
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

// ─── 8. Change Password ──────────────────────────────────────────────────────

export const changePasswordSchema = z
    .object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: passwordSchema,
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
        message: "New password must be different from current password",
        path: ["newPassword"],
    });
