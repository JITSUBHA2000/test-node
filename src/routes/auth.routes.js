import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import validate from "../middlewares/validate.js";
import { registerSchema } from "../validators/auth.validator.js"; 
import { authLimiter } from "../middlewares/rateLimiter.js";

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────────────────

/** POST /api/auth/register */
router.post("/register", authLimiter, validate(registerSchema), authController.register);

export default router;