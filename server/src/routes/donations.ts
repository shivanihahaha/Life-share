import { Router } from 'express';
import { createDonation, getMyDonations, cancelDonation } from '../controllers/donationsController';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createDonationSchema } from '../schemas';

const router = Router();

// POST /api/v1/donations (protected)
router.post('/', requireAuth, validate(createDonationSchema), createDonation);

// GET /api/v1/donations/me (protected)
router.get('/me', requireAuth, getMyDonations);

// PATCH /api/v1/donations/:id/cancel (protected, owner only)
router.patch('/:id/cancel', requireAuth, cancelDonation);

export default router;
