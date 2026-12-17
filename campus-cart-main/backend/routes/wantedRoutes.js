import { Router } from 'express';
import {
  createWantedPost,
  deleteWantedPost,
  getWantedPosts,
} from '../controllers/wantedController.js';
import { protect, requireDbConnection } from '../middleware/authMiddleware.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import {
  requireFields,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', requireDbConnection, getWantedPosts);

router.post(
  '/',
  protect,
  writeLimiter,
  requireFields(['title', 'category', 'maxBudget']),
  createWantedPost
);

router.delete(
  '/:id',
  protect,
  writeLimiter,
  validateObjectId('id'),
  deleteWantedPost
);

export default router;
