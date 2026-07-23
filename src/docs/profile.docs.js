/**
 * Profile API Documentation (JSDoc annotations for swagger-jsdoc)
 * @swagger
 */

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: User profile management (all routes require authentication)
 */

/**
 * @swagger
 * /api/profile:
 *   get:
 *     tags: [Profile]
 *     summary: Get current user's profile
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *                 data:    { $ref: '#/components/schemas/UserProfile' }
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/profile:
 *   put:
 *     tags: [Profile]
 *     summary: Update user profile (name, phone, gender, address)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:    { type: string, example: "Jane Doe" }
 *               phone:   { type: string, example: "+919876543210" }
 *               gender:  { type: string, enum: ["MALE", "FEMALE", "OTHER"] }
 *               address: { type: string, example: "123 Main St, City" }
 *     responses:
 *       200:
 *         description: Profile updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *                 data:    { $ref: '#/components/schemas/UserProfile' }
 *       401:
 *         description: Unauthorized
 *       422:
 *         description: Validation failed
 */

/**
 * @swagger
 * /api/profile/avatar:
 *   post:
 *     tags: [Profile]
 *     summary: Upload or update avatar image
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Image file (jpeg, png, webp, gif) — max 2MB
 *     responses:
 *       200:
 *         description: Avatar updated
 *       400:
 *         description: No file or invalid file type
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/profile/change-password:
 *   post:
 *     tags: [Profile]
 *     summary: Change password (requires current password)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword, confirmPassword]
 *             properties:
 *               currentPassword: { type: string, example: "OldPass1!" }
 *               newPassword:     { type: string, example: "NewPass2@" }
 *               confirmPassword: { type: string, example: "NewPass2@" }
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       400:
 *         description: Current password incorrect or validation failed
 *       401:
 *         description: Unauthorized
 */
