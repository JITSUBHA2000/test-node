/**
 * Nodemailer Transporter
 * Configured via SMTP environment variables.
 */

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false,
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