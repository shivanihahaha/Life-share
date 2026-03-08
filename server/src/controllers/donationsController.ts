import { Request, Response } from 'express';
import { sendDonationConfirmation } from '../services/email';
import prisma from '../lib/prisma';

// ─── POST /api/v1/donations ───────────────────────────────────────────────────
export const createDonation = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { bloodType, donationDate, donationTime, centerId, notes } = req.body;

        if (!bloodType || !donationDate || !donationTime) {
            res.status(400).json({ error: 'bloodType, donationDate, and donationTime are required' });
            return;
        }

        const donation = await prisma.donation.create({
            data: {
                userId,
                bloodType,
                donationDate: new Date(donationDate),
                donationTime,
                centerId: centerId || null,
                notes: notes || null,
            },
        });

        // Respond immediately — send email in background (non-blocking)
        res.status(201).json({ donation });

        // Fire-and-forget: fetch user info and send confirmation email
        prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } })
            .then((user) => {
                if (user) {
                    const formattedDate = new Date(donationDate).toLocaleDateString('en-IN', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                    });
                    sendDonationConfirmation(user.email, user.name ?? 'Donor', bloodType, formattedDate, donationTime);
                }
            })
            .catch(() => {/* ignore — email is best-effort */ });
    } catch (err) {
        console.error('[createDonation]', err);
        res.status(500).json({ error: 'Failed to schedule donation' });
    }
};

// ─── GET /api/v1/donations/me ─────────────────────────────────────────────────
export const getMyDonations = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;

        const donations = await prisma.donation.findMany({
            where: { userId },
            include: { center: { select: { name: true, address: true } } },
            orderBy: { donationDate: 'desc' },
        });

        res.status(200).json({ donations });
    } catch (err) {
        console.error('[getMyDonations]', err);
        res.status(500).json({ error: 'Failed to fetch donation history' });
    }
};

// ─── PATCH /api/v1/donations/:id/cancel ──────────────────────────────────────
export const cancelDonation = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const donation = await prisma.donation.findUnique({ where: { id: String(id) } });
        if (!donation) {
            res.status(404).json({ error: 'Donation not found' });
            return;
        }
        if (donation.userId !== userId) {
            res.status(403).json({ error: 'You can only cancel your own donations' });
            return;
        }
        if (donation.status !== 'scheduled') {
            res.status(400).json({ error: `Cannot cancel a donation with status "${donation.status}"` });
            return;
        }

        const updated = await prisma.donation.update({
            where: { id: String(id) },
            data: { status: 'cancelled' },
        });

        res.status(200).json({ donation: updated });
    } catch (err) {
        console.error('[cancelDonation]', err);
        res.status(500).json({ error: 'Failed to cancel donation' });
    }
};
