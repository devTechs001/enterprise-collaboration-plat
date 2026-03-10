import express from 'express';
import Team from '../models/Team.js';
import { protect } from '../middleware/auth.js';
import { generateInviteCode } from '../utils/helpers.js';
import logger from '../utils/logger.js';

const router = express.Router();

// @desc    Get all teams
// @route   GET /api/teams
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const teams = await Team.find({
      'members.user': req.userId,
    }).populate('members.user', 'username displayName avatar status');
    
    res.json({
      success: true,
      data: { teams },
    });
  } catch (error) {
    logger.error('Get teams error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get teams',
    });
  }
});

// @desc    Create team
// @route   POST /api/teams
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, description, settings } = req.body;
    
    const team = await Team.create({
      name,
      description,
      owner: req.userId,
      members: [{ user: req.userId, role: 'owner' }],
      inviteCode: generateInviteCode(),
      settings,
    });
    
    await team.populate('members.user', 'username displayName avatar');
    
    res.status(201).json({
      success: true,
      data: { team },
    });
  } catch (error) {
    logger.error('Create team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create team',
    });
  }
});

// @desc    Get team by ID
// @route   GET /api/teams/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('members.user', 'username displayName avatar status')
      .populate('channels')
      .populate('projects');
    
    if (!team || !team.isMember(req.userId)) {
      return res.status(404).json({
        success: false,
        message: 'Team not found',
      });
    }
    
    res.json({
      success: true,
      data: { team },
    });
  } catch (error) {
    logger.error('Get team error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get team',
    });
  }
});

export default router;
