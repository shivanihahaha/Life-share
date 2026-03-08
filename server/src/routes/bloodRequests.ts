import { Router } from 'express';
import {
    getBloodRequests, createBloodRequest, respondToRequest, deleteBloodRequest,
} from '../controllers/bloodRequestsController';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBloodRequestSchema } from '../schemas';

const router = Router();

// GET /api/v1/blood-requests?bloodGroup=O+&urgency=critical&page=1&limit=20
router.get('/', getBloodRequests);

// POST /api/v1/blood-requests (protected)
router.post('/', requireAuth, validate(createBloodRequestSchema), createBloodRequest);

// PATCH /api/v1/blood-requests/:id/respond (protected)
router.patch('/:id/respond', requireAuth, respondToRequest);

// DELETE /api/v1/blood-requests/:id (protected, owner only)
router.delete('/:id', requireAuth, deleteBloodRequest);

export default router;
