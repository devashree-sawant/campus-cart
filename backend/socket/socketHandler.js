import mongoose from 'mongoose';
import Conversation from '../models/Conversation.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Registers Socket.IO authentication and participant-scoped conversation rooms.
 */
export function registerSocketHandlers(io) {
  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      return next(new Error('Authentication required for Socket.IO connection.'));
    }

    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.id;
      return next();
    } catch {
      return next(new Error('Invalid or expired Socket.IO token.'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on('conversation:join', async (conversationId, ack) => {
      try {
        if (mongoose.connection.readyState !== 1) {
          return ack?.({ ok: false, error: 'Database not connected' });
        }
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
          return ack?.({ ok: false, error: 'Invalid conversationId' });
        }

        const conv = await Conversation.findById(conversationId);
        const allowed =
          conv &&
          conv.participants.some((p) => p.toString() === socket.userId);

        if (!allowed) {
          return ack?.({ ok: false, error: 'Not a participant of this conversation' });
        }

        socket.join(`conv:${conversationId}`);
        return ack?.({ ok: true });
      } catch (err) {
        return ack?.({ ok: false, error: err.message });
      }
    });

    socket.on('conversation:typing', ({ conversationId, isTyping }) => {
      if (!conversationId) return;
      socket.to(`conv:${conversationId}`).emit('conversation:typing', {
        conversationId,
        userId: socket.userId,
        isTyping: Boolean(isTyping),
      });
    });
  });
}
