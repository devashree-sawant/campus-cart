import { Router } from 'express';
import {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { validateObjectId } from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMyWishlist);
router.post('/:listingId', writeLimiter, validateObjectId('listingId'), addToWishlist);
router.delete(
  '/:listingId',
  writeLimiter,
  validateObjectId('listingId'),
  removeFromWishlist
);

export default router;
