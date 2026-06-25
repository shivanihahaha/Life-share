import { Request, Response } from 'express';
import prisma from '../lib/prisma';

// ─── GET /api/v1/centers ──────────────────────────────────────────────────────
export const getCenters = async (req: Request, res: Response): Promise<void> => {
    try {
        const search = req.query.search as string | undefined;

        // Parse pagination params
        const page = Math.max(1, parseInt(req.query.page as string) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
        const skip = (page - 1) * limit;

        const where = search
            ? {
                OR: [
                    { name: { contains: search, mode: 'insensitive' as const } },
                    { address: { contains: search, mode: 'insensitive' as const } },
                ],
            }
            : undefined;

        // Fetch paginated centers and total count concurrently
        const [centers, total] = await Promise.all([
            prisma.donationCenter.findMany({
                where,
                skip,
                take: limit,
                orderBy: { name: 'asc' },
            }),
            prisma.donationCenter.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            centers,
            pagination: { page, limit, total, totalPages }
        });
    } catch (err) {
        console.error('[getCenters]', err);
        res.status(500).json({ error: 'Failed to fetch centers' });
    }
};

// ─── GET /api/v1/centers/:id ──────────────────────────────────────────────────
export const getCenterById = async (req: Request, res: Response): Promise<void> => {
    try {
        const center = await prisma.donationCenter.findUnique({
            where: { id: req.params.id as string },
        });
        if (!center) {
            res.status(404).json({ error: 'Center not found' });
            return;
        }
        res.status(200).json({ center });
    } catch (err) {
        console.error('[getCenterById]', err);
        res.status(500).json({ error: 'Failed to fetch center' });
    }
};
