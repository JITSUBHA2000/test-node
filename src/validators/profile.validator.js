/**
 * Profile Validators (Zod)
 * Validation schemas for user profile routes.
 */

import { z } from "zod";

// ─── Update Profile ───────────────────────────────────────────────────────────

export const updateProfileSchema = z.object({
    name: z.string().min(1, "Name is required").trim().optional(),
    phone: z
        .string()
        .regex(/^\+?[0-9]{7,15}$/, "Please provide a valid phone number")
        .optional()
        .or(z.literal("")),
    gender: z.enum(["MALE", "FEMALE", "OTHER"], {
        errorMap: () => ({ message: "Gender must be MALE, FEMALE, or OTHER" }),
    }).optional(),
    address: z.string().trim().max(500, "Address must be less than 500 characters").optional().or(z.literal("")),
});
