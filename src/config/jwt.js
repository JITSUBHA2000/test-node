/**
 * JWT Configuration
 * Provides sign and verify helpers for access & refresh tokens.
 */

import jwt from "jsonwebtoken";

const {
    JWT_SECRET,
    JWT_EXPIRE = "15m",
    JWT_REFRESH_SECRET,
    JWT_REFRESH_EXPIRE = "7d",
} = process.env;

// ─── Access Token ────────────────────────────────────────────────────────────

/**
 * Signs an access token with the given payload.
 * @param {object} payload
 * @returns {string} signed JWT
 */
export const signAccessToken = (payload) =>
    jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRE });

/**
 * Verifies an access token.
 * @param {string} token
 * @returns {object} decoded payload
 */
export const verifyAccessToken = (token) =>
    jwt.verify(token, JWT_SECRET);

// ─── Refresh Token ───────────────────────────────────────────────────────────

/**
 * Signs a refresh token with the given payload.
 * @param {object} payload
 * @returns {string} signed JWT
 */
export const signRefreshToken = (payload) =>
    jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRE });

/**
 * Verifies a refresh token.
 * @param {string} token
 * @returns {object} decoded payload
 */
export const verifyRefreshToken = (token) =>
    jwt.verify(token, JWT_REFRESH_SECRET);
