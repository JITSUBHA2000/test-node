/**
 * Auth Controller
 * Thin controller layer — delegates all logic to auth.service.js.
 * Handles HTTP request/response only.
 */

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse } from "../utils/response.js";
import * as authService from "../services/auth.service.js";

// ─── POST /api/auth/register ─────────────────────────────────────────────────
export const register = asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return successResponse(res, result.message, null, 201);
});

// ─── POST /api/auth/verify-email ─────────────────────────────────────────────
export const verifyEmail = asyncHandler(async (req, res) => {
    const result = await authService.verifyEmail(req.body);
    return successResponse(res, result.message);
});

// ─── POST /api/auth/resend-otp ───────────────────────────────────────────────
export const resendOtp = asyncHandler(async (req, res) => {
    const result = await authService.resendOtp(req.body);
    return successResponse(res, result.message);
});

// ─── POST /api/auth/login ────────────────────────────────────────────────────
export const login = asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);

    // Set refresh token as HttpOnly cookie
    res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return successResponse(res, "Login successful.", {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    });
});

// ─── POST /api/auth/logout ───────────────────────────────────────────────────
export const logout = asyncHandler(async (req, res) => {
    await authService.logout({ userId: req.user.id });

    // Clear cookie
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });

    return successResponse(res, "Logged out successfully.");
});

// ─── POST /api/auth/forgot-password ──────────────────────────────────────────
export const forgotPassword = asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword(req.body);
    return successResponse(res, result.message);
});

// ─── POST /api/auth/verify-reset-otp ─────────────────────────────────────────
export const verifyResetOtp = asyncHandler(async (req, res) => {
    const result = await authService.verifyResetOtp(req.body);
    return successResponse(res, result.message);
});

// ─── POST /api/auth/reset-password ───────────────────────────────────────────
export const resetPassword = asyncHandler(async (req, res) => {
    const result = await authService.resetPassword(req.body);
    return successResponse(res, result.message);
});

// ─── POST /api/auth/change-password ──────────────────────────────────────────
export const changePassword = asyncHandler(async (req, res) => {
    const result = await authService.changePassword({
        userId: req.user.id,
        ...req.body,
    });
    return successResponse(res, result.message);
});

// ─── POST /api/auth/refresh-token ────────────────────────────────────────────
export const refreshToken = asyncHandler(async (req, res) => {
    // Accept from cookie or body
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    const result = await authService.refreshTokens({ refreshToken: token });

    res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return successResponse(res, "Token refreshed successfully.", {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    });
});
