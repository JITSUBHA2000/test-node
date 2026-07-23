/**
 * Swagger / OpenAPI 3.0 Configuration
 * Generates API documentation available at /api/docs
 */

import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: `${process.env.APP_NAME || "Auth App"} API`,
            version: "1.0.0",
            description: "Complete Authentication & User Management API",
        },
        servers: [
            {
                url: process.env.BASE_URL || "http://localhost:5000",
                description: "Development Server",
            },
        ],
        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
            schemas: {
                SuccessResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "object" },
                    },
                },
                ErrorResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string" },
                    },
                },
                ValidationErrorResponse: {
                    type: "object",
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string", example: "Validation failed." },
                        errors: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    field: { type: "string" },
                                    message: { type: "string" },
                                },
                            },
                        },
                    },
                },
                UserProfile: {
                    type: "object",
                    properties: {
                        id: { type: "string", format: "uuid" },
                        name: { type: "string" },
                        email: { type: "string", format: "email" },
                        phone: { type: "string", nullable: true },
                        address: { type: "string", nullable: true },
                        gender: { type: "string", enum: ["MALE", "FEMALE", "OTHER"], nullable: true },
                        role: { type: "string", enum: ["SUPER_ADMIN", "ADMIN", "USER"] },
                        status: { type: "string", enum: ["PENDING_EMAIL_VERIFICATION", "ACTIVE", "INACTIVE", "BANNED"] },
                        emailVerified: { type: "boolean" },
                        avatar: { type: "string", nullable: true },
                        lastLogin: { type: "string", format: "date-time", nullable: true },
                        createdAt: { type: "string", format: "date-time" },
                        updatedAt: { type: "string", format: "date-time" },
                    },
                },
            },
        },
    },
    apis: ["./src/docs/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
