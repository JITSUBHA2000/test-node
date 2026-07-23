/**
 * Express App Bootstrap
 * Registers all middleware, routes, Swagger UI, and error handler.
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import swaggerUi from "swagger-ui-express";

import { swaggerSpec } from "./src/docs/swagger.js";
import routes from "./src/routes/index.js";
import errorHandler from "./src/middlewares/errorHandler.js";
import { generalLimiter } from "./src/middlewares/rateLimiter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// ─── Security ─────────────────────────────────────────────────────────────────

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // Allow serving uploaded images
  })
);

app.use(
  cors({
    origin: process.env.BASE_URL || "http://localhost:5000",
    credentials: true, // Allow cookies
  })
);

// ─── Rate Limiting ────────────────────────────────────────────────────────────

app.use(generalLimiter);

// ─── Parsers ──────────────────────────────────────────────────────────────────

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── Logging ──────────────────────────────────────────────────────────────────

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// ─── Static Files (Avatar Uploads) ───────────────────────────────────────────

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ─── API Documentation ────────────────────────────────────────────────────────

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: `${process.env.APP_NAME || "Auth App"} API Docs`,
  })
);

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: `${process.env.APP_NAME || "Auth App"} API is running`,
    version: "1.0.0",
    docs: `${process.env.BASE_URL || "http://localhost:5000"}/api/docs`,
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use("/api", routes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// ─── Centralized Error Handler (must be last) ─────────────────────────────────

app.use(errorHandler);

export default app;
