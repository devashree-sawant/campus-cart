import { Router } from 'express';
import {
  awardBadgeToUser,
  createBadge,
  getAdminOverview,
  getReports,
  listUsersForModeration,
  resolveReport,
  toggleUserSuspension,
  verifyStudentAccount,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';
import {
  requireFields,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/reports', getReports);
router.patch(
  '/reports/:id',
  validateObjectId('id'),
  requireFields(['status']),
  resolveReport
);

router.get('/users', listUsersForModeration);
router.patch('/users/:id/verify', validateObjectId('id'), verifyStudentAccount);
router.patch('/users/:id/suspend', validateObjectId('id'), toggleUserSuspension);

router.post(
  '/badges',
  requireFields(['code', 'name', 'description']),
  createBadge
);
router.post(
  '/badges/award',
  requireFields(['userId', 'badgeId']),
  awardBadgeToUser
);

export default router;
