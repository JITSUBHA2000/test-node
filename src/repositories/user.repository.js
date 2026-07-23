/**
 * User Repository
 * All direct database operations for the User model via Prisma.
 * No business logic here — only data access.
 */

import prisma from "../config/db.js";

// ─── Create ───────────────────────────────────────────────────────────────────

/**
 * Create a new user.
 * @param {object} data
 * @returns {Promise<User>}
 */
export const createUser = (data) =>
    prisma.user.create({ data });

// ─── Read ─────────────────────────────────────────────────────────────────────

/**
 * Find a user by email (excludes soft-deleted).
 * @param {string} email
 * @returns {Promise<User|null>}
 */
export const findUserByEmail = (email) =>
    prisma.user.findFirst({
        where: { email, deletedAt: null },
    });

/**
 * Find a user by ID (excludes soft-deleted).
 * @param {string} id
 * @returns {Promise<User|null>}
 */
export const findUserById = (id) =>
    prisma.user.findFirst({
        where: { id, deletedAt: null },
    });

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update a user by ID.
 * @param {string} id
 * @param {object} data
 * @returns {Promise<User>}
 */
export const updateUser = (id, data) =>
    prisma.user.update({ where: { id }, data });

// ─── OTP (Email Verification) ─────────────────────────────────────────────────

/**
 * Save OTP and expiry to user record.
 * @param {string} id
 * @param {string} otp
 * @param {Date} otpExpireAt
 */
export const setOtp = (id, otp, otpExpireAt) =>
    prisma.user.update({
        where: { id },
        data: { otp, otpExpireAt },
    });

/**
 * Clear OTP fields after successful verification.
 * @param {string} id
 */
export const clearOtp = (id) =>
    prisma.user.update({
        where: { id },
        data: { otp: null, otpExpireAt: null },
    });

// ─── Reset OTP (Forgot Password) ──────────────────────────────────────────────

/**
 * Save reset OTP and expiry to user record.
 * @param {string} id
 * @param {string} otp
 * @param {Date} expireAt
 */
export const setResetOtp = (id, otp, expireAt) =>
    prisma.user.update({
        where: { id },
        data: { resetOtp: otp, resetOtpExpireAt: expireAt },
    });

/**
 * Clear reset OTP fields after successful password reset.
 * @param {string} id
 */
export const clearResetOtp = (id) =>
    prisma.user.update({
        where: { id },
        data: { resetOtp: null, resetOtpExpireAt: null },
    });

// ─── Refresh Token ────────────────────────────────────────────────────────────

/**
 * Save hashed refresh token to user record.
 * @param {string} id
 * @param {string} token
 */
export const setRefreshToken = (id, token) =>
    prisma.user.update({
        where: { id },
        data: { refreshToken: token },
    });

/**
 * Clear refresh token on logout.
 * @param {string} id
 */
export const clearRefreshToken = (id) =>
    prisma.user.update({
        where: { id },
        data: { refreshToken: null },
    });

// ─── Last Login ───────────────────────────────────────────────────────────────

/**
 * Update the lastLogin timestamp.
 * @param {string} id
 */
export const updateLastLogin = (id) =>
    prisma.user.update({
        where: { id },
        data: { lastLogin: new Date() },
    });
