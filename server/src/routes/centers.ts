import { Router } from 'express';
import { getCenters, getCenterById } from '../controllers/centersController';

const router = Router();

// GET /api/v1/centers?search=...
router.get('/', getCenters);

// GET /api/v1/centers/:id
router.get('/:id', getCenterById);

export default router;

