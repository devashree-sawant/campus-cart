import { Router } from 'express';
import {
  createListing,
  deleteListing,
  getListingById,
  getListings,
  reportListing,
  updateListing,
} from '../controllers/listingController.js';
import { protect, requireDbConnection } from '../middleware/authMiddleware.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { uploadImages } from '../middleware/uploadMiddleware.js';
import {
  requireFields,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', requireDbConnection, getListings);
router.get('/:id', validateObjectId('id'), requireDbConnection, getListingById);

router.post(
  '/',
  protect,
  writeLimiter,
  uploadImages.array('images', 4),
  requireFields(['title', 'description', 'price', 'category', 'condition']),
  createListing
);

router.patch('/:id', protect, writeLimiter, validateObjectId('id'), updateListing);
router.delete('/:id', protect, writeLimiter, validateObjectId('id'), deleteListing);

router.post(
  '/:id/report',
  protect,
  writeLimiter,
  validateObjectId('id'),
  requireFields(['reason']),
  reportListing
);

export default router;
