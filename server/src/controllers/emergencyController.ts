import { Request, Response } from 'express';
import { sendEmergencyAlert } from '../services/email';
import { sendEmergencySMS } from '../services/sms';
import prisma from '../lib/prisma';

// ─── POST /api/v1/emergency ───────────────────────────────────────────────────
// Creates a critical BloodRequest and fires email + SMS notifications.
export const createEmergencyRequest = async (req: Request, res: Response): Promise<void> => {
    try {
        const { patientName, bloodGroup, unitsNeeded, hospital, address, phone, reason } = req.body;

        if (!patientName || !bloodGroup || !hospital || !address || !phone) {
            res.status(400).json({ error: 'patientName, bloodGroup, hospital, address, and phone are required' });
            return;
        }

        const request = await prisma.bloodRequest.create({
            data: {
                userId: req.user?.userId ?? null,
                patientName,
                bloodGroup,
                unitsNeeded: Number(unitsNeeded) || 1,
                hospital,
                address,
                phone,
                urgency: 'critical',
                reason: reason || null,
                status: 'open',
            },
        });

        // Respond immediately — notifications fire in background
        res.status(201).json({
            request,
            message: 'Emergency request filed. Blood banks will be notified.',
        });

        // Fire-and-forget: email alert + SMS alert
        const alertEmail = process.env.EMAIL_ALERT_TO || process.env.EMAIL_FROM || '';
        const alertPhone = process.env.SMS_ALERT_TO || phone;

        sendEmergencyAlert(alertEmail, patientName, bloodGroup, hospital, phone).catch(() => { });
        sendEmergencySMS(alertPhone, patientName, bloodGroup, hospital, phone).catch(() => { });
    } catch (err) {
        console.error('[createEmergencyRequest]', err);
        res.status(500).json({ error: 'Failed to file emergency request' });
    }
};
