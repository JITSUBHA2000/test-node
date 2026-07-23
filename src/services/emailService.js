/**
 * Email Service
 * Reusable email sender using Nodemailer + HTML templates.
 * Replaces {{PLACEHOLDERS}} in templates with real values.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import transporter from "../config/mail.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.join(__dirname, "../templates/emails");

const APP_NAME = process.env.APP_NAME || "Auth App";
const MAIL_FROM = process.env.MAIL_FROM || `"${APP_NAME}" <no-reply@authapp.com>`;

// ─── Template Loader ─────────────────────────────────────────────────────────

/**
 * Load an HTML template and replace all {{KEY}} placeholders.
 * @param {string} templateName - filename without extension
 * @param {object} variables
 * @returns {string} rendered HTML
 */
const renderTemplate = (templateName, variables = {}) => {
    const templatePath = path.join(TEMPLATE_DIR, `${templateName}.html`);
    let html = fs.readFileSync(templatePath, "utf-8");

    // Replace all {{PLACEHOLDER}} occurrences
    Object.entries(variables).forEach(([key, value]) => {
        html = html.replaceAll(`{{${key}}}`, value ?? "");
    });

    return html;
};

// ─── Base Send ───────────────────────────────────────────────────────────────

const sendEmail = async ({ to, subject, html }) => {
    await transporter.sendMail({
        from: MAIL_FROM,
        to,
        subject,
        html,
    });
};

// ─── Welcome Email ───────────────────────────────────────────────────────────

export const sendWelcomeEmail = async ({ name, email }) => {
    const html = renderTemplate("welcome", {
        APP_NAME,
        NAME: name,
        EMAIL: email,
        YEAR: new Date().getFullYear(),
    });

    await sendEmail({
        to: email,
        subject: `Welcome to ${APP_NAME} 🎉`,
        html,
    });
};

// ─── Verification OTP ────────────────────────────────────────────────────────

export const sendVerificationEmail = async ({ name, email, otp }) => {
    const html = renderTemplate("verifyEmail", {
        APP_NAME,
        NAME: name,
        EMAIL: email,
        OTP: otp,
        YEAR: new Date().getFullYear(),
    });

    await sendEmail({
        to: email,
        subject: `Your Verification Code — ${APP_NAME}`,
        html,
    });
};

// ─── Resend OTP ──────────────────────────────────────────────────────────────

export const sendResendOtpEmail = async ({ name, email, otp }) => {
    const html = renderTemplate("resendOtp", {
        APP_NAME,
        NAME: name,
        EMAIL: email,
        OTP: otp,
        YEAR: new Date().getFullYear(),
    });

    await sendEmail({
        to: email,
        subject: `New Verification Code — ${APP_NAME}`,
        html,
    });
};

// ─── Forgot Password OTP ─────────────────────────────────────────────────────

export const sendForgotPasswordEmail = async ({ name, email, otp }) => {
    const html = renderTemplate("forgotPassword", {
        APP_NAME,
        NAME: name,
        EMAIL: email,
        OTP: otp,
        YEAR: new Date().getFullYear(),
    });

    await sendEmail({
        to: email,
        subject: `Password Reset Code — ${APP_NAME}`,
        html,
    });
};

// ─── Password Changed ────────────────────────────────────────────────────────

export const sendPasswordChangedEmail = async ({ name, email }) => {
    const html = renderTemplate("passwordChanged", {
        APP_NAME,
        NAME: name,
        EMAIL: email,
        DATETIME: new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" }),
        YEAR: new Date().getFullYear(),
    });

    await sendEmail({
        to: email,
        subject: `Password Changed — ${APP_NAME}`,
        html,
    });
};
