import { Router } from 'express';
import {
  getUserProfile,
  updateMyProfile,
} from '../controllers/userController.js';
import { protect, requireDbConnection } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.patch('/me', protect, updateMyProfile);
router.get('/:id', validateObjectId('id'), requireDbConnection, getUserProfile);

export default router;
