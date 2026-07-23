/**
 * Nodemailer Transporter
 * Configured via SMTP environment variables.
 */

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    secure: Number(process.env.MAIL_PORT) === 465, // true for 465, false for others
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
});

// Verify SMTP connection on startup
transporter.verify((error) => {
    if (error) {
        console.error("[Mail] SMTP connection failed:", error.message);
    } else {
        console.log("[Mail] SMTP server ready — emails will be sent from:", process.env.MAIL_USER);
    }
});

export default transporter;
