/**
 * Profile Routes
 * All protected profile management endpoints.
 */

import { Router } from "express";
import * as profileController from "../controllers/profile.controller.js";
import authenticate from "../middlewares/authenticate.js";
import validate from "../middlewares/validate.js";
import upload from "../middlewares/upload.js";
import { updateProfileSchema } from "../validators/profile.validator.js";
import { changePasswordSchema } from "../validators/auth.validator.js";

const router = Router();

// All profile routes require authentication
router.use(authenticate);

/** GET  /api/profile */
router.get("/", profileController.getProfile);

/** PUT  /api/profile */
router.put("/", validate(updateProfileSchema), profileController.updateProfile);

/** POST /api/profile/avatar */
router.post("/avatar", upload.single("avatar"), profileController.updateAvatar);

/** POST /api/profile/change-password */
router.post("/change-password", validate(changePasswordSchema), profileController.changePassword);

export default router;
