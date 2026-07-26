import asyncHandler from "../utils/asyncHandler.js";
import { successResponse } from "../utils/response.js";
import * as authService from "../services/auth.service.js";

// ─── POST /api/auth/register ─────────────────────────────────────────────────
export const register = asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return successResponse(res, result.message, null, 200);
});