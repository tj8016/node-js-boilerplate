const express = require('express');
const {Auth} = require('../../controllers');

const router = express.Router();

/**
 * @openapi
 * /sign-up:
 *   post:
 *     tags:
 *       - Auth
 *     summary: User Sign Up API
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignUpRequest'
 *     responses:
 *       200:
 *         description: Sign up successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignUpResponse'
 */

router.post('/sign-up', Auth.SignUp);

/**
 * @openapi
 * /login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: User Login API
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 */

router.post('/login', Auth.Login);

/**
 * @openapi
 * /refresh-token:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Generate new access token using refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: New access token generated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/RefreshTokenResponse'
 */

router.get('/refresh-token/:email/:device_id', Auth.RefreshToken);

/**
 * @openapi
 * /logout:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Logout API to revoke refresh token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LogoutRequest'
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LogoutResponse'
 */
router.post('/logout', Auth.Logout);

module.exports = router;
