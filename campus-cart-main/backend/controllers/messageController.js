import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function isParticipant(conversation, userId) {
  return conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );
}

export const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate('participants', 'name hostel verified')
    .populate('listing', 'title price status images')
    .sort({ lastMessageAt: -1 });

  res.status(200).json({
    success: true,
    conversations,
  });
});

export const createOrGetConversation = asyncHandler(async (req, res) => {
  const { recipientId, listingId, wantedPostId } = req.body;

  if (recipientId === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot start a conversation with yourself.');
  }

  const recipient = await User.findById(recipientId);
  if (!recipient) {
    throw new ApiError(404, 'Recipient student not found.');
  }

  const query = {
    participants: { $all: [req.user._id, recipientId] },
    ...(listingId ? { listing: listingId } : {}),
    ...(wantedPostId ? { wantedPost: wantedPostId } : {}),
  };

  let conversation = await Conversation.findOne(query)
    .populate('participants', 'name hostel verified')
    .populate('listing', 'title price status images');

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [req.user._id, recipientId],
      listing: listingId || null,
      wantedPost: wantedPostId || null,
    });
    conversation = await conversation.populate([
      { path: 'participants', select: 'name hostel verified' },
      { path: 'listing', select: 'title price status images' },
    ]);
  }

  res.status(200).json({
    success: true,
    conversation,
  });
});

export const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  // Strict privacy check: only participants may read messages
  if (!isParticipant(conversation, req.user._id)) {
    throw new ApiError(
      403,
      'Access denied. Only conversation participants can view these messages.'
    );
  }

  const messages = await Message.find({ conversation: conversation._id })
    .populate('sender', 'name')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    messages,
  });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const conversation = await Conversation.findById(req.params.conversationId);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  // Strict privacy check: only participants may send messages
  if (!isParticipant(conversation, req.user._id)) {
    throw new ApiError(
      403,
      'Access denied. Only conversation participants can send messages.'
    );
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text: text.trim(),
    readBy: [req.user._id],
  });

  conversation.lastMessage = text.trim();
  conversation.lastMessageAt = new Date();
  await conversation.save();

  const recipientId = conversation.participants.find(
    (p) => p.toString() !== req.user._id.toString()
  );

  if (recipientId) {
    await Notification.create({
      user: recipientId,
      type: 'message',
      title: `New message from ${req.user.name}`,
      body: text.trim().slice(0, 120),
      link: `/messages?conv=${conversation._id}`,
    });
  }

  const populated = await message.populate('sender', 'name');

  const io = req.app.get('io');
  if (io) {
    io.to(`conv:${conversation._id}`).emit('message:new', populated);
  }

  res.status(201).json({
    success: true,
    message: populated,
  });
});
