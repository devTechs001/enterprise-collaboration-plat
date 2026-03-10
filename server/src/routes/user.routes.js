import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { getActiveUsers, isUserOnline } from '../socket/socketHandler.js';
import logger from '../utils/logger.js';

const router = express.Router();

// @desc    Get all users (with pagination and search)
// @route   GET /api/users
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, sort = 'createdAt', order = 'desc' } = req.query;
    
    const query = { isActive: true };
    
    if (search) {
      query.$text = { $search: search };
    }
    
    const users = await User.find(query)
      .select('-password')
      .sort({ [sort]: order === 'asc' ? 1 : -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .populate('teams', 'name slug avatar');
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    logger.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get users',
    });
  }
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('teams', 'name slug avatar')
      .populate('friends', 'username displayName avatar status');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    const isOnline = isUserOnline(user._id.toString());
    
    res.json({
      success: true,
      data: {
        user: {
          ...user.toObject(),
          isOnline,
        },
      },
    });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user',
    });
  }
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const { displayName, bio, avatar, socialLinks, skills, preferences, settings } = req.body;
    
    const user = await User.findById(req.userId);
    
    if (displayName) user.displayName = displayName;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;
    if (socialLinks) user.socialLinks = socialLinks;
    if (skills) user.skills = skills;
    if (preferences) user.preferences = { ...user.preferences, ...preferences };
    if (settings) user.settings = { ...user.settings, ...settings };
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
});

// @desc    Update username
// @route   PUT /api/users/username
// @access  Private
router.put('/username', protect, async (req, res) => {
  try {
    const { username } = req.body;
    
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Username already taken',
      });
    }
    
    const user = await User.findById(req.userId);
    user.username = username;
    await user.save();
    
    res.json({
      success: true,
      message: 'Username updated successfully',
      data: { user },
    });
  } catch (error) {
    logger.error('Update username error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update username',
    });
  }
});

// @desc    Add friend
// @route   POST /api/users/:id/friend
// @access  Private
router.post('/:id/friend', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    const friend = await User.findById(req.params.id);
    
    if (!friend) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    
    if (user.friends.includes(friend._id)) {
      return res.status(400).json({
        success: false,
        message: 'Already friends',
      });
    }
    
    user.friends.push(friend._id);
    await user.save();
    
    res.json({
      success: true,
      message: 'Friend added successfully',
    });
  } catch (error) {
    logger.error('Add friend error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add friend',
    });
  }
});

// @desc    Remove friend
// @route   DELETE /api/users/:id/friend
// @access  Private
router.delete('/:id/friend', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    user.friends = user.friends.filter(
      id => id.toString() !== req.params.id
    );
    await user.save();
    
    res.json({
      success: true,
      message: 'Friend removed successfully',
    });
  } catch (error) {
    logger.error('Remove friend error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove friend',
    });
  }
});

// @desc    Block user
// @route   POST /api/users/:id/block
// @access  Private
router.post('/:id/block', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    if (!user.blockedUsers.includes(req.params.id)) {
      user.blockedUsers.push(req.params.id);
      await user.save();
    }
    
    res.json({
      success: true,
      message: 'User blocked successfully',
    });
  } catch (error) {
    logger.error('Block user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to block user',
    });
  }
});

// @desc    Unblock user
// @route   DELETE /api/users/:id/block
// @access  Private
router.delete('/:id/block', protect, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    
    user.blockedUsers = user.blockedUsers.filter(
      id => id.toString() !== req.params.id
    );
    await user.save();
    
    res.json({
      success: true,
      message: 'User unblocked successfully',
    });
  } catch (error) {
    logger.error('Unblock user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unblock user',
    });
  }
});

// @desc    Get online users
// @route   GET /api/users/online
// @access  Private
router.get('/status/online', protect, async (req, res) => {
  try {
    const onlineUserIds = getActiveUsers();
    
    const onlineUsers = await User.find({
      _id: { $in: onlineUserIds },
    }).select('username displayName avatar status');
    
    res.json({
      success: true,
      data: { onlineUsers },
    });
  } catch (error) {
    logger.error('Get online users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get online users',
    });
  }
});

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
router.get('/search', protect, async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query required',
      });
    }
    
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { displayName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
      isActive: true,
    })
      .select('-password')
      .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: { users },
    });
  } catch (error) {
    logger.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search users',
    });
  }
});

export default router;
