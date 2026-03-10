import express from 'express';
import Conversation from '../models/Conversation.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

// @desc    Get user conversations
// @route   GET /api/conversations
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      'participants.user': req.userId,
    })
      .populate('participants.user', 'username displayName avatar status')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });
    
    res.json({
      success: true,
      data: { conversations },
    });
  } catch (error) {
    logger.error('Get conversations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversations',
    });
  }
});

// @desc    Create conversation
// @route   POST /api/conversations
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { type, name, participantIds, settings } = req.body;
    
    let conversation;
    
    if (type === 'direct') {
      // Check if conversation already exists
      const existing = await Conversation.findOne({
        type: 'direct',
        participants: {
          $all: [
            { $elemMatch: { user: req.userId } },
            { $elemMatch: { user: participantIds[0] } },
          ],
        },
      });
      
      if (existing) {
        return res.json({
          success: true,
          data: { conversation: existing },
        });
      }
    }
    
    const participants = [
      { user: req.userId, role: 'admin' },
      ...participantIds.map(id => ({ user: id })),
    ];
    
    conversation = await Conversation.create({
      type,
      name,
      participants,
      createdBy: req.userId,
      settings,
    });
    
    res.status(201).json({
      success: true,
      data: { conversation },
    });
  } catch (error) {
    logger.error('Create conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create conversation',
    });
  }
});

// @desc    Get conversation by ID
// @route   GET /api/conversations/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate('participants.user', 'username displayName avatar status')
      .populate('lastMessage');
    
    if (!conversation || !conversation.isParticipant(req.userId)) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
      });
    }
    
    res.json({
      success: true,
      data: { conversation },
    });
  } catch (error) {
    logger.error('Get conversation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversation',
    });
  }
});

export default router;
