import express from 'express';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

// @desc    Get messages for a conversation
// @route   GET /api/messages/conversation/:conversationId
// @access  Private
router.get('/conversation/:conversationId', protect, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation || !conversation.isParticipant(req.userId)) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }
    
    const messages = await Message.find({ conversation: conversationId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('sender', 'username displayName avatar status')
      .populate('mentions', 'username displayName avatar')
      .populate('reactions.user', 'username displayName avatar');
    
    res.json({
      success: true,
      data: {
        messages: messages.reverse(),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    logger.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get messages',
    });
  }
});

// @desc    Get single message
// @route   GET /api/messages/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id)
      .populate('sender', 'username displayName avatar status')
      .populate('mentions', 'username displayName avatar');
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }
    
    res.json({
      success: true,
      data: { message },
    });
  } catch (error) {
    logger.error('Get message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get message',
    });
  }
});

export default router;
