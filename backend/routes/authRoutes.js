import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import { protect, requireDbConnection } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { requireFields } from '../middleware/validateMiddleware.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  requireFields(['name', 'email', 'password', 'studentId']),
  requireDbConnection,
  register
);

router.post(
  '/login',
  authLimiter,
  requireFields(['email', 'password']),
  requireDbConnection,
  login
);

router.get('/me', protect, getMe);

export default router;
