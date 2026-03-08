import { PrismaClient } from '@prisma/client';

// ─── Shared Prisma Singleton ───────────────────────────────────────────────────
// Using a single shared instance prevents exhausting DB connection limits.
// NeonDB serverless recommends keeping connection_limit low.

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
        datasources: {
            db: {
                url: process.env.DATABASE_URL,
            },
        },
    });

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;
