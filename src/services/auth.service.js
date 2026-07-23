/**
 * Auth Service
 * Business logic for all authentication flows.
 * Calls Repository for DB access, Email Service for notifications.
 */

import bcrypt from "bcrypt";
import {
    createUser,
    findUserByEmail,
    findUserById,
    updateUser,
    setOtp,
    clearOtp,
    setResetOtp,
    clearResetOtp,
    setRefreshToken,
    clearRefreshToken,
    updateLastLogin,
} from "../repositories/user.repository.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../config/jwt.js";
import { generateOtp, getOtpExpiry } from "../utils/otp.js";
import {
    sendWelcomeEmail,
    sendVerificationEmail,
    sendResendOtpEmail,
    sendForgotPasswordEmail,
    sendPasswordChangedEmail,
} from "./emailService.js";

const SALT_ROUNDS = 12;

// ─── 1. Register ──────────────────────────────────────────────────────────────

export const register = async ({ name, email, password }) => {
    // Check email uniqueness
    const existing = await findUserByEmail(email);
    if (existing) {
        const err = new Error("An account with this email already exists.");
        err.statusCode = 409;
        throw err;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Generate verification OTP
    const otp = generateOtp();
    const otpExpireAt = getOtpExpiry(10);

    // Create user (status: PENDING_EMAIL_VERIFICATION by default)
    const user = await createUser({
        name,
        email,
        password: hashedPassword,
        otp,
        otpExpireAt,
    });

    // Send emails (fire-and-forget — don't await to avoid blocking response)
    sendWelcomeEmail({ name, email }).catch((err) => console.error("[Email] sendWelcomeEmail failed:", err.message));
    sendVerificationEmail({ name, email, otp }).catch((err) => console.error("[Email] sendVerificationEmail failed:", err.message));

    return { message: "Registration successful. Please verify your email." };
};

// ─── 2. Verify Email ─────────────────────────────────────────────────────────

export const verifyEmail = async ({ email, otp }) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const err = new Error("No account found with this email address.");
        err.statusCode = 404;
        throw err;
    }

    if (user.emailVerified) {
        const err = new Error("Email is already verified.");
        err.statusCode = 400;
        throw err;
    }

    if (!user.otp || !user.otpExpireAt) {
        const err = new Error("No OTP found. Please request a new one.");
        err.statusCode = 400;
        throw err;
    }

    if (new Date() > new Date(user.otpExpireAt)) {
        const err = new Error("OTP has expired. Please request a new one.");
        err.statusCode = 400;
        throw err;
    }

    if (user.otp !== otp) {
        const err = new Error("Invalid OTP.");
        err.statusCode = 400;
        throw err;
    }

    // Mark email as verified and activate account
    await updateUser(user.id, {
        emailVerified: true,
        status: "ACTIVE",
        otp: null,
        otpExpireAt: null,
    });

    return { message: "Email verified successfully. You can now log in." };
};

// ─── 3. Resend OTP ───────────────────────────────────────────────────────────

export const resendOtp = async ({ email }) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const err = new Error("No account found with this email address.");
        err.statusCode = 404;
        throw err;
    }

    if (user.emailVerified) {
        const err = new Error("Email is already verified.");
        err.statusCode = 400;
        throw err;
    }

    // Generate new OTP (invalidates previous)
    const otp = generateOtp();
    const otpExpireAt = getOtpExpiry(10);

    await setOtp(user.id, otp, otpExpireAt);
    sendResendOtpEmail({ name: user.name, email, otp }).catch((err) => console.error("[Email] sendResendOtpEmail failed:", err.message));

    return { message: "A new OTP has been sent to your email." };
};

// ─── 4. Login ─────────────────────────────────────────────────────────────────

export const login = async ({ email, password }) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const err = new Error("Invalid email or password.");
        err.statusCode = 401;
        throw err;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        const err = new Error("Invalid email or password.");
        err.statusCode = 401;
        throw err;
    }

    // Check email verification
    if (!user.emailVerified) {
        const err = new Error("Please verify your email before logging in.");
        err.statusCode = 403;
        throw err;
    }

    // Check account status
    if (user.status !== "ACTIVE") {
        const err = new Error(`Your account is ${user.status.toLowerCase().replace("_", " ")}. Please contact support.`);
        err.statusCode = 403;
        throw err;
    }

    // Generate tokens
    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken({ id: user.id });

    // Save refresh token & update lastLogin
    await setRefreshToken(user.id, refreshToken);
    await updateLastLogin(user.id);

    // Return safe user data (exclude sensitive fields)
    const { password: _, otp: __, otpExpireAt: ___, resetOtp: ____, resetOtpExpireAt: _____, refreshToken: ______, ...safeUser } = user;

    return {
        user: safeUser,
        accessToken,
        refreshToken,
    };
};

// ─── 5. Logout ───────────────────────────────────────────────────────────────

export const logout = async ({ userId }) => {
    await clearRefreshToken(userId);
    return { message: "Logged out successfully." };
};

// ─── 6. Forgot Password ──────────────────────────────────────────────────────

export const forgotPassword = async ({ email }) => {
    const user = await findUserByEmail(email);

    // Always return success to prevent user enumeration attacks
    if (!user || user.status !== "ACTIVE") {
        return { message: "If this email is registered, a password reset code has been sent." };
    }

    const otp = generateOtp();
    const expireAt = getOtpExpiry(10);

    await setResetOtp(user.id, otp, expireAt);
    sendForgotPasswordEmail({ name: user.name, email, otp }).catch((err) => console.error("[Email] sendForgotPasswordEmail failed:", err.message));

    return { message: "If this email is registered, a password reset code has been sent." };
};

// ─── 7. Verify Reset OTP ─────────────────────────────────────────────────────

export const verifyResetOtp = async ({ email, otp }) => {
    const user = await findUserByEmail(email);

    if (!user) {
        const err = new Error("Invalid email or OTP.");
        err.statusCode = 400;
        throw err;
    }

    if (!user.resetOtp || !user.resetOtpExpireAt) {
        const err = new Error("No reset OTP found. Please request a new one.");
        err.statusCode = 400;
        throw err;
    }

    if (new Date() > new Date(user.resetOtpExpireAt)) {
        const err = new Error("OTP has expired. Please request a new one.");
        err.statusCode = 400;
        throw err;
    }

    if (user.resetOtp !== otp) {
        const err = new Error("Invalid OTP.");
        err.statusCode = 400;
        throw err;
    }

    return { message: "OTP verified successfully. You may now reset your password." };
};

// ─── 8. Reset Password ───────────────────────────────────────────────────────

export const resetPassword = async ({ email, otp, newPassword }) => {
    const user = await findUserByEmail(email);

    if (!user || !user.resetOtp || !user.resetOtpExpireAt) {
        const err = new Error("Invalid request. Please start the forgot password process again.");
        err.statusCode = 400;
        throw err;
    }

    if (new Date() > new Date(user.resetOtpExpireAt)) {
        const err = new Error("OTP has expired. Please request a new one.");
        err.statusCode = 400;
        throw err;
    }

    if (user.resetOtp !== otp) {
        const err = new Error("Invalid OTP.");
        err.statusCode = 400;
        throw err;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    // Update password and clear reset OTP
    await updateUser(user.id, {
        password: hashedPassword,
        resetOtp: null,
        resetOtpExpireAt: null,
        refreshToken: null, // Invalidate all sessions
    });

    sendPasswordChangedEmail({ name: user.name, email }).catch((err) => console.error("[Email] sendPasswordChangedEmail failed:", err.message));

    return { message: "Password has been reset successfully. Please log in with your new password." };
};

// ─── 9. Change Password ──────────────────────────────────────────────────────

export const changePassword = async ({ userId, currentPassword, newPassword }) => {
    const user = await findUserById(userId);

    if (!user) {
        const err = new Error("User not found.");
        err.statusCode = 404;
        throw err;
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
        const err = new Error("Current password is incorrect.");
        err.statusCode = 400;
        throw err;
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await updateUser(userId, { password: hashedPassword });
    sendPasswordChangedEmail({ name: user.name, email: user.email }).catch((err) => console.error("[Email] sendPasswordChangedEmail failed:", err.message));

    return { message: "Password changed successfully." };
};

// ─── 10. Refresh Token ───────────────────────────────────────────────────────

export const refreshTokens = async ({ refreshToken }) => {
    if (!refreshToken) {
        const err = new Error("Refresh token is required.");
        err.statusCode = 401;
        throw err;
    }

    // Verify the refresh token
    let decoded;
    try {
        decoded = verifyRefreshToken(refreshToken);
    } catch {
        const err = new Error("Invalid or expired refresh token.");
        err.statusCode = 401;
        throw err;
    }

    const user = await findUserById(decoded.id);

    if (!user || user.refreshToken !== refreshToken) {
        const err = new Error("Invalid refresh token. Please log in again.");
        err.statusCode = 401;
        throw err;
    }

    // Generate new access token
    const accessToken = signAccessToken({ id: user.id, email: user.email, role: user.role });
    const newRefreshToken = signRefreshToken({ id: user.id });

    // Rotate refresh token
    await setRefreshToken(user.id, newRefreshToken);

    return { accessToken, refreshToken: newRefreshToken };
};
