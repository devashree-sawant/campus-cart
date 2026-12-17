import { Router } from 'express';
import {
  createOrGetConversation,
  getConversations,
  getMessages,
  sendMessage,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import {
  requireFields,
  validateObjectId,
} from '../middleware/validateMiddleware.js';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.post(
  '/conversations',
  writeLimiter,
  requireFields(['recipientId']),
  createOrGetConversation
);

router.get(
  '/:conversationId',
  validateObjectId('conversationId'),
  getMessages
);

router.post(
  '/:conversationId',
  writeLimiter,
  validateObjectId('conversationId'),
  requireFields(['text']),
  sendMessage
);

export default router;
