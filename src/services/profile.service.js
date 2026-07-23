/**
 * Profile Service
 * Business logic for user profile operations.
 */

import { findUserById, updateUser } from "../repositories/user.repository.js";

// ─── Get Profile ──────────────────────────────────────────────────────────────

export const getProfile = async ({ userId }) => {
    const user = await findUserById(userId);

    if (!user) {
        const err = new Error("User not found.");
        err.statusCode = 404;
        throw err;
    }

    // Return safe user data
    const { password, otp, otpExpireAt, resetOtp, resetOtpExpireAt, refreshToken, ...safeUser } = user;
    return safeUser;
};

// ─── Update Profile ───────────────────────────────────────────────────────────

export const updateProfile = async ({ userId, data }) => {
    const user = await findUserById(userId);

    if (!user) {
        const err = new Error("User not found.");
        err.statusCode = 404;
        throw err;
    }

    // Only allow profile fields: name, phone, gender, address
    const allowedFields = ["name", "phone", "gender", "address"];
    const updateData = {};

    allowedFields.forEach((field) => {
        if (data[field] !== undefined) {
            updateData[field] = data[field] === "" ? null : data[field];
        }
    });

    const updated = await updateUser(userId, updateData);
    const { password, otp, otpExpireAt, resetOtp, resetOtpExpireAt, refreshToken, ...safeUser } = updated;

    return safeUser;
};

// ─── Update Avatar ─────────────────────────────────────────────────────────────

export const updateAvatar = async ({ userId, avatarPath }) => {
    const user = await findUserById(userId);

    if (!user) {
        const err = new Error("User not found.");
        err.statusCode = 404;
        throw err;
    }

    await updateUser(userId, { avatar: avatarPath });

    return { avatar: avatarPath };
};
