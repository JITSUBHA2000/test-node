/**
 * Profile Controller
 * Handles GET /api/profile, PUT /api/profile, POST /api/profile/avatar,
 * and POST /api/profile/change-password (delegated to authService).
 */

import asyncHandler from "../utils/asyncHandler.js";
import { successResponse } from "../utils/response.js";
import * as profileService from "../services/profile.service.js";
import * as authService from "../services/auth.service.js";

// ─── GET /api/profile ─────────────────────────────────────────────────────────
export const getProfile = asyncHandler(async (req, res) => {
    const data = await profileService.getProfile({ userId: req.user.id });
    return successResponse(res, "Profile retrieved successfully.", data);
});

// ─── PUT /api/profile ─────────────────────────────────────────────────────────
export const updateProfile = asyncHandler(async (req, res) => {
    const data = await profileService.updateProfile({ userId: req.user.id, data: req.body });
    return successResponse(res, "Profile updated successfully.", data);
});

// ─── POST /api/profile/avatar ─────────────────────────────────────────────────
export const updateAvatar = asyncHandler(async (req, res) => {
    if (!req.file) {
        const err = new Error("No image file provided.");
        err.statusCode = 400;
        throw err;
    }

    // Store relative path (e.g., "uploads/avatars/filename.jpg")
    const avatarPath = req.file.path.replace(/\\/g, "/");
    const data = await profileService.updateAvatar({ userId: req.user.id, avatarPath });
    return successResponse(res, "Avatar updated successfully.", data);
});

// ─── POST /api/profile/change-password ───────────────────────────────────────
export const changePassword = asyncHandler(async (req, res) => {
    const result = await authService.changePassword({
        userId: req.user.id,
        ...req.body,
    });
    return successResponse(res, result.message);
});
