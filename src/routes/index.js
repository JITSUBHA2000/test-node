/**
 * Route Aggregator
 * Mounts all application routes under /api prefix.
 */

import { Router } from "express";
import authRoutes from "./auth.routes.js";

const router = Router();

router.use("/auth", authRoutes);

export default router;