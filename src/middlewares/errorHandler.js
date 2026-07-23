/**
 * Centralized Error Handler
 * Handles all errors thrown in the application and returns standardized responses.
 * Must be registered LAST in app.js (after all routes).
 */

import { ZodError } from "zod";

// Prisma error codes
const PRISMA_UNIQUE_VIOLATION = "P2002";
const PRISMA_NOT_FOUND = "P2025";

const errorHandler = (err, req, res, _next) => {
    // Log full error in development
    if (process.env.NODE_ENV === "development") {
        console.error("❌ Error:", err);
    }

    // ─── Zod Validation Error ───────────────────────────────────────────────────
    if (err instanceof ZodError) {
        return res.status(422).json({
            success: false,
            message: "Validation failed.",
            errors: err.errors.map((e) => ({
                field: e.path.join("."),
                message: e.message,
            })),
        });
    }

    // ─── Prisma Errors ──────────────────────────────────────────────────────────
    if (err.code === PRISMA_UNIQUE_VIOLATION) {
        const field = err.meta?.target?.[0] || "field";
        return res.status(409).json({
            success: false,
            message: `A record with this ${field} already exists.`,
        });
    }

    if (err.code === PRISMA_NOT_FOUND) {
        return res.status(404).json({
            success: false,
            message: err.meta?.cause || "Record not found.",
        });
    }

    // ─── JWT Errors ─────────────────────────────────────────────────────────────
    if (err.name === "JsonWebTokenError") {
        return res.status(401).json({
            success: false,
            message: "Invalid token.",
        });
    }

    if (err.name === "TokenExpiredError") {
        return res.status(401).json({
            success: false,
            message: "Token has expired.",
        });
    }

    // ─── Multer Errors ──────────────────────────────────────────────────────────
    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            success: false,
            message: "File size exceeds the 2MB limit.",
        });
    }

    // ─── Custom Application Errors ──────────────────────────────────────────────
    if (err.statusCode) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    // ─── Unknown / Unhandled Errors ─────────────────────────────────────────────
    return res.status(500).json({
        success: false,
        message: process.env.NODE_ENV === "production"
            ? "An internal server error occurred."
            : err.message || "An internal server error occurred.",
    });
};

export default errorHandler;
