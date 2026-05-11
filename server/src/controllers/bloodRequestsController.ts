import { Request, Response } from 'express';
import { sendResponderNotification } from '../services/email';
import { sendResponderSMS } from '../services/sms';
import prisma from '../lib/prisma';

// ─── GET /api/v1/blood-requests ───────────────────────────────────────────────
export const getBloodRequests = async (req: Request, res: Response): Promise<void> => {
    try {
        const bloodGroup = req.query.bloodGroup as string | undefined;
        const urgency = req.query.urgency as string | undefined;
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
        const skip = (page - 1) * limit;

        const where = {
            status: 'open',
            ...(bloodGroup ? { bloodGroup } : {}),
            ...(urgency ? { urgency } : {}),
        };

        const [requests, total] = await Promise.all([
            prisma.bloodRequest.findMany({
                where,
                orderBy: [{ urgency: 'desc' }, { createdAt: 'desc' }],
                include: { user: { select: { name: true } } },
                skip,
                take: limit,
            }),
            prisma.bloodRequest.count({ where }),
        ]);

        res.status(200).json({
            requests,
            pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
        });
    } catch (err) {
        console.error('[getBloodRequests]', err);
        res.status(500).json({ error: 'Failed to fetch blood requests' });
    }
};

// ─── DELETE /api/v1/blood-requests/:id ───────────────────────────────────────
export const deleteBloodRequest = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { id } = req.params;

        const request = await prisma.bloodRequest.findUnique({ where: { id: String(id) } });
        if (!request) {
            res.status(404).json({ error: 'Blood request not found' });
            return;
        }
        if (request.userId !== userId) {
            res.status(403).json({ error: 'You can only cancel your own requests' });
            return;
        }
        if (request.status === 'fulfilled') {
            res.status(400).json({ error: 'Cannot cancel a fulfilled request' });
            return;
        }

        await prisma.bloodRequest.delete({ where: { id: String(id) } });
        res.status(200).json({ message: 'Blood request cancelled successfully' });
    } catch (err) {
        console.error('[deleteBloodRequest]', err);
        res.status(500).json({ error: 'Failed to cancel blood request' });
    }
};

// ─── POST /api/v1/blood-requests ─────────────────────────────────────────────
export const createBloodRequest = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.user!.userId;
        const { patientName, bloodGroup, unitsNeeded, hospital, address, phone, urgency, reason } = req.body;

        if (!patientName || !bloodGroup || !unitsNeeded || !hospital || !address || !phone) {
            res.status(400).json({ error: 'All required fields must be provided' });
            return;
        }

        const request = await prisma.bloodRequest.create({
            data: {
                userId,
                patientName,
                bloodGroup,
                unitsNeeded: Number(unitsNeeded),
                hospital,
                address,
                phone,
                urgency: urgency || 'medium',
                reason: reason || null,
            },
        });

        res.status(201).json({ request });
    } catch (err) {
        console.error('[createBloodRequest]', err);
        res.status(500).json({ error: 'Failed to create blood request' });
    }
};

// ─── PATCH /api/v1/blood-requests/:id/respond ────────────────────────────────
export const respondToRequest = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        const request = await prisma.bloodRequest.findUnique({
            where: { id },
            include: { user: { select: { email: true, name: true, phone: true } } },
        });
        if (!request) {
            res.status(404).json({ error: 'Blood request not found' });
            return;
        }

        const updated = await prisma.bloodRequest.update({
            where: { id },
            data: { status: 'fulfilled', updatedAt: new Date() },
        });

        // Respond immediately
        res.status(200).json({ request: updated });

        // Fire-and-forget: notify the seeker via email + SMS
        if (request.user) {
            const { email, name, phone } = request.user;
            const seekerName = name ?? request.patientName;

            sendResponderNotification(email, seekerName, request.bloodGroup, request.hospital).catch(() => { });

            if (phone) {
                sendResponderSMS(phone, seekerName, request.bloodGroup).catch(() => { });
            }
        } else {
            // Anonymous SOS request fallback
            const seekerName = request.patientName;
            
            if (request.phone) {
                sendResponderSMS(request.phone, seekerName, request.bloodGroup).catch(() => { });
            }
            // We don't have an email for anonymous SOS requests right now, so we only send SMS.
        }
    } catch (err) {
        console.error('[respondToRequest]', err);
        res.status(500).json({ error: 'Failed to respond to request' });
    }
};
