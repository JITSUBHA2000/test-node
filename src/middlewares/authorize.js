/**
 * Authorization Middleware
 * Role-based access control. Must be used AFTER authenticate middleware.
 * Usage: authorize("ADMIN", "SUPER_ADMIN")
 */

import { errorResponse } from "../utils/response.js";

/**
 * Creates a middleware that only allows users with the specified roles.
 * @param {...string} roles - Allowed roles (SUPER_ADMIN, ADMIN, USER)
 * @returns {Function} Express middleware
 */
const authorize = (...roles) => (req, res, next) => {
    if (!req.user) {
        return errorResponse(res, "Authentication required.", 401);
    }

    if (!roles.includes(req.user.role)) {
        return errorResponse(
            res,
            `Access denied. Required role: ${roles.join(" or ")}.`,
            403
        );
    }

    next();
};

export default authorize;
