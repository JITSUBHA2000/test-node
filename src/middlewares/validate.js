/**
 * Zod Validation Middleware
 * Validates req.body against a Zod schema before reaching the controller.
 * On failure, throws a formatted error that the error handler will catch.
 */

import { ZodError } from "zod";

/**
 * @param {import('zod').ZodSchema} schema
 * @returns {Function} Express middleware
 */
const validate = (schema) => (req, res, next) => {
    try {
        req.body = schema.parse(req.body);
        next();
    } catch (err) {
        if (err instanceof ZodError) {
            // Format Zod errors into field-message pairs
            const errors = err.errors.map((e) => ({
                field: e.path.join("."),
                message: e.message,
            }));

            return res.status(422).json({
                success: false,
                message: "Validation failed.",
                errors,
            });
        }
        next(err);
    }
};

export default validate;
