/**
 * Authentication Middleware
 * Verifies Bearer JWT from Authorization header, attaches req.user.
 */

import { verifyAccessToken } from "../config/jwt.js";
import { findUserById } from "../repositories/user.repository.js";
import { errorResponse } from "../utils/response.js";

const authenticate = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return errorResponse(res, "Access denied. No token provided.", 401);
        }

        const token = authHeader.split(" ")[1];
        const decoded = verifyAccessToken(token);

        // Fetch fresh user to ensure account is still active
        const user = await findUserById(decoded.id);

        if (!user) {
            return errorResponse(res, "User no longer exists.", 401);
        }

        if (user.status !== "ACTIVE") {
            return errorResponse(res, "Account is inactive or banned.", 403);
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return errorResponse(res, "Access token has expired. Please refresh your token.", 401);
        }
        if (err.name === "JsonWebTokenError") {
            return errorResponse(res, "Invalid access token.", 401);
        }
        next(err);
    }
};

export default authenticate;
