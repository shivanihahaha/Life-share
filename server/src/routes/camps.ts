import { Router } from 'express';
import { getCamps, registerForCamp, getMyRegistrations, updateCampStatus } from '../controllers/campsController';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/v1/camps
router.get('/', getCamps);

// GET /api/v1/camps/my-registrations (protected)
router.get('/my-registrations', requireAuth, getMyRegistrations);

// POST /api/v1/camps/:id/register (protected)
router.post('/:id/register', requireAuth, registerForCamp);

// PATCH /api/v1/camps/:id (protected)
router.patch('/:id', requireAuth, updateCampStatus);

export default router;
