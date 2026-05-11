import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createEmergencyRequest } from '../controllers/emergencyController';
import { validate } from '../middleware/validate';
import { emergencySchema } from '../schemas';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// ─── Strict rate limit for emergency route ───────────────────────────────────
// 5 requests per hour per IP to prevent SMS/email abuse.
const emergencyLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too many emergency requests from this IP. Please wait before trying again, or call emergency services directly.',
    },
    skipSuccessfulRequests: false,
});

// POST /api/v1/emergency
// Auth is optional — emergencies can be filed without a login.
// The strict rate limiter + Zod validation guards against abuse.
router.post('/', emergencyLimiter, optionalAuth, validate(emergencySchema), createEmergencyRequest);

export default router;
