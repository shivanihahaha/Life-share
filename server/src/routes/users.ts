import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateUserSchema } from '../schemas';
import { getMe, updateMe, getMyActivity, uploadPhoto } from '../controllers/usersController';
import { upload } from '../services/cloudinary';

const router = Router();

// All user routes are protected
router.get('/me', requireAuth, getMe);
router.patch('/me', requireAuth, validate(updateUserSchema), updateMe);
router.get('/me/activity', requireAuth, getMyActivity);
router.post('/me/photo', requireAuth, upload.single('photo'), uploadPhoto);

export default router;
