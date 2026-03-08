import { Router } from 'express';
import {
    register, login, me, refreshAccessToken, logout,
    forgotPassword, resetPassword, changePassword,
} from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    registerSchema, loginSchema,
    forgotPasswordSchema, resetPasswordSchema, changePasswordSchema,
} from '../schemas';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', validate(registerSchema), register);

// POST /api/v1/auth/login
router.post('/login', validate(loginSchema), login);

// GET /api/v1/auth/me  (protected)
router.get('/me', requireAuth, me);

// POST /api/v1/auth/refresh  — uses httpOnly refreshToken cookie
router.post('/refresh', refreshAccessToken);

// POST /api/v1/auth/logout  — clears the refreshToken cookie
router.post('/logout', logout);

// POST /api/v1/auth/forgot-password
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);

// POST /api/v1/auth/reset-password
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// POST /api/v1/auth/change-password  (protected)
router.post('/change-password', requireAuth, validate(changePasswordSchema), changePassword);

export default router;
