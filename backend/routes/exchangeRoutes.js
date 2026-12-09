import { Router } from 'express';
import {
  createExchange,
  getMyExchanges,
  updateExchangeStatus,
} from '../controllers/exchangeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import {
  requireFields,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyExchanges);
router.post(
  '/',
  writeLimiter,
  requireFields(['listingId']),
  createExchange
);
router.patch(
  '/:id/status',
  writeLimiter,
  validateObjectId('id'),
  requireFields(['status']),
  updateExchangeStatus
);

export default router;
