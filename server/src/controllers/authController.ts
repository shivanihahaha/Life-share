import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { CookieOptions } from 'express';
import prisma from '../lib/prisma';

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = '1h';
const REFRESH_TOKEN_EXPIRY = '7d';
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

// ─── Cookie config ────────────────────────────────────────────────────────────
const refreshCookieOptions: CookieOptions = {
    httpOnly: true,                            // Never accessible via JS
    secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
    sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
    maxAge: REFRESH_TOKEN_EXPIRY_MS,
    path: '/api/v1/auth',                      // Only sent to auth endpoints
};

// ─── Token helpers ───────────────────────────────────────────────────────────
const signAccessToken = (userId: string, email: string): string =>
    jwt.sign({ userId, email }, process.env.JWT_SECRET as string, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
    });

const signRefreshToken = (userId: string): string =>
    jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET as string, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
    });

// ─── POST /api/v1/auth/register ───────────────────────────────────────────────
export const register = async (req: Request, res: Response): Promise<void> => {
    // req.body already validated by Zod middleware
    const { email, password, name } = req.body;
    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            res.status(409).json({ error: 'An account with this email already exists' });
            return;
        }

        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        const user = await prisma.user.create({
            data: { email, passwordHash, name },
            select: { id: true, email: true, name: true, bloodType: true, createdAt: true },
        });

        const accessToken = signAccessToken(user.id, user.email);
        const refreshToken = signRefreshToken(user.id);

        res.cookie('refreshToken', refreshToken, refreshCookieOptions);
        res.status(201).json({ token: accessToken, user });
    } catch (err) {
        console.error('[register]', err);
        res.status(500).json({ error: 'Registration failed' });
    }
};

// ─── POST /api/v1/auth/login ──────────────────────────────────────────────────
export const login = async (req: Request, res: Response): Promise<void> => {
    // req.body already validated by Zod middleware
    const { email, password } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            res.status(401).json({ error: 'Invalid email or password' });
            return;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) {
            res.status(401).json({ error: 'Invalid email or password' });
            return;
        }

        const accessToken = signAccessToken(user.id, user.email);
        const refreshToken = signRefreshToken(user.id);

        res.cookie('refreshToken', refreshToken, refreshCookieOptions);
        res.status(200).json({
            token: accessToken,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                bloodType: user.bloodType,
                createdAt: user.createdAt,
            },
        });
    } catch (err) {
        console.error('[login]', err);
        res.status(500).json({ error: 'Login failed' });
    }
};

// ─── POST /api/v1/auth/refresh ────────────────────────────────────────────────
// Uses the httpOnly refreshToken cookie to issue a new access token.
export const refreshAccessToken = async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies?.refreshToken as string | undefined;

    if (!token) {
        res.status(401).json({ error: 'No refresh token provided' });
        return;
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET as string) as { userId: string };

        // Verify user still exists
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { id: true, email: true },
        });

        if (!user) {
            res.clearCookie('refreshToken', { path: '/api/v1/auth' });
            res.status(401).json({ error: 'User not found' });
            return;
        }

        // Issue a fresh access token
        const newAccessToken = signAccessToken(user.id, user.email);

        // Optionally rotate refresh token (sliding window)
        const newRefreshToken = signRefreshToken(user.id);
        res.cookie('refreshToken', newRefreshToken, refreshCookieOptions);

        res.status(200).json({ token: newAccessToken });
    } catch (err) {
        // Token expired or tampered with
        res.clearCookie('refreshToken', { path: '/api/v1/auth' });
        res.status(401).json({ error: 'Refresh token is invalid or expired' });
    }
};

// ─── POST /api/v1/auth/logout ─────────────────────────────────────────────────
export const logout = (_req: Request, res: Response): void => {
    res.clearCookie('refreshToken', { path: '/api/v1/auth' });
    res.status(200).json({ message: 'Logged out successfully' });
};

// ─── GET /api/v1/auth/me ─────────────────────────────────────────────────────
export const me = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                bloodType: true,
                phone: true,
                profilePhoto: true,
                createdAt: true,
            },
        });

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.status(200).json({ user });
    } catch (err) {
        console.error('[me]', err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// ─── POST /api/v1/auth/forgot-password ───────────────────────────────────────
// Generates a 6-digit OTP, stores a hashed version, emails it to the user.
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        // Always respond 200 to prevent user enumeration
        if (!user) {
            res.status(200).json({ message: 'If that email exists, a reset code has been sent.' });
            return;
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
        const otpHash = await bcrypt.hash(otp, 10);
        const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        await prisma.user.update({
            where: { email },
            data: { resetToken: otpHash, resetTokenExpiry: expiry },
        });

        // Fire-and-forget email
        const { sendPasswordResetOTP } = await import('../services/email');
        sendPasswordResetOTP(email, user.name ?? 'User', otp).catch(() => { });

        res.status(200).json({ message: 'If that email exists, a reset code has been sent.' });
    } catch (err) {
        console.error('[forgotPassword]', err);
        res.status(500).json({ error: 'Failed to send reset code' });
    }
};

// ─── POST /api/v1/auth/reset-password ────────────────────────────────────────
// Validates the OTP and sets a new password.
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
    const { email, otp, newPassword } = req.body;
    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.resetToken || !user.resetTokenExpiry) {
            res.status(400).json({ error: 'Invalid or expired reset code' });
            return;
        }

        // Check expiry
        if (new Date() > user.resetTokenExpiry) {
            await prisma.user.update({ where: { email }, data: { resetToken: null, resetTokenExpiry: null } });
            res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
            return;
        }

        // Check OTP
        const valid = await bcrypt.compare(otp, user.resetToken);
        if (!valid) {
            res.status(400).json({ error: 'Invalid reset code' });
            return;
        }

        const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
        await prisma.user.update({
            where: { email },
            data: { passwordHash, resetToken: null, resetTokenExpiry: null },
        });

        res.status(200).json({ message: 'Password reset successfully. Please log in with your new password.' });
    } catch (err) {
        console.error('[resetPassword]', err);
        res.status(500).json({ error: 'Failed to reset password' });
    }
};

// ─── POST /api/v1/auth/change-password ───────────────────────────────────────
// Lets an authenticated user change their password.
export const changePassword = async (req: Request, res: Response): Promise<void> => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user!.userId;
    try {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        const valid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!valid) {
            res.status(400).json({ error: 'Current password is incorrect' });
            return;
        }

        const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
        await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (err) {
        console.error('[changePassword]', err);
        res.status(500).json({ error: 'Failed to change password' });
    }
};

