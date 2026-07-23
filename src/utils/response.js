/**
 * Standard API Response Helpers
 * All API responses follow a consistent JSON envelope.
 */

/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {string} message
 * @param {object|null} data
 * @param {number} statusCode
 */
export const successResponse = (res, message, data = null, statusCode = 200) => {
    const response = { success: true, message };
    if (data !== null && data !== undefined) response.data = data;
    return res.status(statusCode).json(response);
};

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {string} message
 * @param {number} statusCode
 * @param {object|null} errors
 */
export const errorResponse = (res, message, statusCode = 400, errors = null) => {
    const response = { success: false, message };
    if (errors) response.errors = errors;
    return res.status(statusCode).json(response);
};
