/**
 * Rate Limiters
 * Prevents brute force attacks on auth endpoints.
 */

import rateLimit from "express-rate-limit";

/**
 * Auth limiter: 5 requests per 15 minutes per IP.
 * Applied to login, register, OTP, password reset routes.
 */
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests from this IP. Please try again after 15 minutes.",
    },
});

/**
 * General limiter: 100 requests per 15 minutes per IP.
 * Applied globally in app.js.
 */
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
});
