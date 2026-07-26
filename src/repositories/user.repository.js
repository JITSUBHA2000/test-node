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

export const findUserByEmail = (email) =>
    prisma.user.findFirst({
        where: { email, deletedAt: null }
    });