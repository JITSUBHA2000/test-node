import prisma from "../config/db.js";

export const createOtp = (data) => {
    return prisma.otp.create({
        data,
    });
};