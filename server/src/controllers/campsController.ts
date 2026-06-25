import { Request, Response } from 'express';
import { sendCampRegistrationConfirmation } from '../services/email';
import prisma from '../lib/prisma';

// ─── PATCH /api/v1/camps/:id ──────────────────────────────────────────────────
export const updateCampStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const campId = req.params.id as string;
        const { status } = req.body;

        if (!status || !['upcoming', 'ongoing', 'completed', 'cancelled'].includes(status)) {
            res.status(400).json({ error: 'Invalid status' });
            return;
        }

        const camp = await prisma.bloodCamp.update({
            where: { id: campId },
            data: { status },
        });

        res.status(200).json({ camp });
    } catch (err) {
        console.error('[updateCampStatus]', err);
        res.status(500).json({ error: 'Failed to update camp status' });
    }
};

// ─── GET /api/v1/camps ────────────────────────────────────────────────────────
export const getCamps = async (_req: Request, res: Response): Promise<void> => {
    try {
        const camps = await prisma.bloodCamp.findMany({
            where: { status: 'upcoming' },
            orderBy: { date: 'asc' },
        });
        res.status(200).json({ camps });
    } catch (err) {
        console.error('[getCamps]', err);
        res.status(500).json({ error: 'Failed to fetch camps' });
    }
};

// ─── POST /api/v1/camps/:id/register ─────────────────────────────────────────
export const registerForCamp = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const campId = req.params.id as string;

        // Interactive transaction: re-read camp inside the transaction to prevent race conditions
        const registration = await prisma.$transaction(async (tx) => {
            const camp = await tx.bloodCamp.findUnique({ where: { id: campId } });
            if (!camp) {
                throw Object.assign(new Error('Camp not found'), { statusCode: 404 });
            }
            if (camp.spotsRegistered >= camp.spotsTotal) {
                throw Object.assign(new Error('This camp is fully booked'), { statusCode: 400 });
            }

            const reg = await tx.campRegistration.create({ data: { campId, userId } });
            await tx.bloodCamp.update({
                where: { id: campId },
                data: { spotsRegistered: { increment: 1 } },
            });
            return { reg, camp };
        });

        // Respond immediately — send email in background
        res.status(201).json({ registration: registration.reg });

        // Fire-and-forget: send camp registration confirmation email
        const camp = registration.camp;
        prisma.user
            .findUnique({ where: { id: userId }, select: { email: true, name: true } })
            .then((user) => {
                if (user) {
                    const formattedDate = new Date(camp.date).toLocaleDateString('en-IN', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    });
                    sendCampRegistrationConfirmation(
                        user.email,
                        user.name ?? 'Volunteer',
                        camp.name,
                        formattedDate,
                        camp.location,
                    );
                }
            })
            .catch(() => {/* ignore — email is best-effort */ });
    } catch (err: unknown) {
        // Unique constraint = already registered
        if ((err as { code?: string }).code === 'P2002') {
            res.status(409).json({ error: 'You are already registered for this camp' });
            return;
        }
        // Custom status codes from our transaction throws
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode) {
            res.status(statusCode).json({ error: (err as Error).message });
            return;
        }
        console.error('[registerForCamp]', err);
        res.status(500).json({ error: 'Failed to register for camp' });
    }
};

// ─── GET /api/v1/camps/my-registrations ──────────────────────────────────────
export const getMyRegistrations = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        const registrations = await prisma.campRegistration.findMany({
            where: { userId },
            include: { camp: true },
            orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({ registrations });
    } catch (err) {
        console.error('[getMyRegistrations]', err);
        res.status(500).json({ error: 'Failed to fetch registrations' });
    }
};
