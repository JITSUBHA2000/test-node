/**
 * OTP Generator
 * Generates a cryptographically random 6-digit OTP string.
 */

import crypto from "crypto";

/**
 * Generates a 6-digit numeric OTP.
 * @returns {string} 6-digit OTP
 */
export const generateOtp = () => {
    // Generate a random number between 100000 and 999999
    const otp = crypto.randomInt(100000, 999999);
    return otp.toString();
};

/**
 * Returns OTP expiry date (default 10 minutes from now).
 * @param {number} minutes
 * @returns {Date}
 */
export const getOtpExpiry = (minutes = 10) => {
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + minutes);
    return expiry;
};
