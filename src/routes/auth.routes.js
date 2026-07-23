/**
 * Auth Routes
 * All public and protected authentication endpoints.
 */

import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import { authLimiter } from "../middlewares/rateLimiter.js";
import {
    registerSchema,
    verifyEmailSchema,
    resendOtpSchema,
    loginSchema,
    forgotPasswordSchema,
    verifyResetOtpSchema,
    resetPasswordSchema,
    changePasswordSchema,
} from "../validators/auth.validator.js";

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────────────────

/** POST /api/auth/register */
router.post("/register", authLimiter, validate(registerSchema), authController.register);

/** POST /api/auth/verify-email */
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), authController.verifyEmail);

/** POST /api/auth/resend-otp */
router.post("/resend-otp", authLimiter, validate(resendOtpSchema), authController.resendOtp);

/** POST /api/auth/login */
router.post("/login", authLimiter, validate(loginSchema), authController.login);

/** POST /api/auth/forgot-password */
router.post("/forgot-password", authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);

/** POST /api/auth/verify-reset-otp */
router.post("/verify-reset-otp", authLimiter, validate(verifyResetOtpSchema), authController.verifyResetOtp);

/** POST /api/auth/reset-password */
router.post("/reset-password", authLimiter, validate(resetPasswordSchema), authController.resetPassword);

/** POST /api/auth/refresh-token */
router.post("/refresh-token", authController.refreshToken);

// ─── Protected Routes ─────────────────────────────────────────────────────────

/** POST /api/auth/logout */
router.post("/logout", authenticate, authController.logout);

export default router;
