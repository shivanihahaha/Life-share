import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { uploadToCloudinary } from '../services/cloudinary';

// ─── GET /api/v1/users/me ─────────────────────────────────────────────────────
export const getMe = async (req: Request, res: Response): Promise<void> => {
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
                _count: {
                    select: {
                        donations: true,
                        bloodRequests: true,
                        campRegistrations: true,
                    },
                },
            },
        });

        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.status(200).json({ user });
    } catch (err) {
        console.error('[getMe]', err);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};

// ─── PATCH /api/v1/users/me ───────────────────────────────────────────────────
export const updateMe = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        // Only allow safe fields — never allow email or passwordHash here
        const { name, phone, bloodType, isAvailableToDonate } = req.body;

        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                ...(name !== undefined ? { name: String(name).trim() || null } : {}),
                ...(phone !== undefined ? { phone: String(phone).trim() || null } : {}),
                ...(bloodType !== undefined ? { bloodType: String(bloodType).trim() || null } : {}),
                ...(isAvailableToDonate !== undefined ? { isAvailableToDonate: Boolean(isAvailableToDonate) } : {}),
            },
            select: {
                id: true,
                email: true,
                name: true,
                bloodType: true,
                phone: true,
                profilePhoto: true,
                isAvailableToDonate: true,
                createdAt: true,
            },
        });

        res.status(200).json({ user: updated });
    } catch (err) {
        console.error('[updateMe]', err);
        res.status(500).json({ error: 'Failed to update profile' });
    }
};

// ─── GET /api/v1/users/me/donations ──────────────────────────────────────────
// Convenience endpoint so Profile.tsx can fetch everything in one place
export const getMyActivity = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        const [donations, bloodRequests, campRegistrations] = await Promise.all([
            prisma.donation.findMany({
                where: { userId },
                include: { center: { select: { name: true, address: true } } },
                orderBy: { donationDate: 'desc' },
            }),
            prisma.bloodRequest.findMany({
                where: { userId },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.campRegistration.findMany({
                where: { userId },
                include: {
                    camp: {
                        select: {
                            id: true,
                            name: true,
                            organizer: true,
                            date: true,
                            time: true,
                            location: true,
                            status: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
        ]);

        res.status(200).json({ donations, bloodRequests, campRegistrations });
    } catch (err) {
        console.error('[getMyActivity]', err);
        res.status(500).json({ error: 'Failed to fetch activity' });
    }
};

// ─── POST /api/v1/users/me/photo ──────────────────────────────────────────────
export const uploadPhoto = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        if (!req.file) {
            res.status(400).json({ error: 'No image file provided' });
            return;
        }

        // Upload buffer to Cloudinary
        const secureUrl = await uploadToCloudinary(req.file.buffer, `crimson-connect/users/${userId}`);

        // Update user record
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { profilePhoto: secureUrl },
            select: { id: true, profilePhoto: true },
        });

        res.status(200).json({
            message: 'Profile photo updated successfully',
            profilePhoto: updatedUser.profilePhoto
        });
    } catch (err) {
        console.error('[uploadPhoto]', err);
        res.status(500).json({ error: 'Failed to upload photo' });
    }
};
