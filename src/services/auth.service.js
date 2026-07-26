import bcrypt from "bcrypt";

import {
    createUser,
    findUserByEmail
} from "../repositories/user.repository.js";

import { createOtp } from "../repositories/otp.repository.js";

import {
    signAccessToken,
    signRefreshToken,
    verifyAccessToken,
    verifyRefreshToken
} from "../config/jwt.js";

import {
    generateOtp,
    getOtpExpiry
} from "../utils/otp.js";

import {
    sendVerificationEmail
} from "../services/emailService.js";

const SALT_ROUNDS = 12;

export const register = async({name, email, password}) => {
    try{
        // Check email uniqueness
        const existing = await findUserByEmail(email);
        if (existing) {
            const err = new Error("An account with this email already exists.");
            err.statusCode = 409;
            throw err;
        }
        // Hash password
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const user = await createUser({
            name,
            email,
            password: hashedPassword,
        })
        // Generate verification OTP
        const otp = generateOtp();
        const otpExpireAt = getOtpExpiry(10);
        await createOtp({
            email,
            code: otp,
            type: "EMAIL_VERIFICATION",
            expiresAt: otpExpireAt,
        });
        // Send OTP to user
        sendVerificationEmail({ name, email, otp }).catch((err) => console.error("[Email] sendVerificationEmail failed:", err.message));
        // We return a success message instead of tokens
        return {
            message: "Registration successful. Please verify your email address.",
        };
    }catch(error){
        throw error;
    }
}

