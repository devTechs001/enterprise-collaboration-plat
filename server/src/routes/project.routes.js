import express from 'express';
import Project from '../models/Project.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({
      'members.user': req.userId,
    }).populate('members.user', 'username displayName avatar');
    
    res.json({
      success: true,
      data: { projects },
    });
  } catch (error) {
    logger.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get projects',
    });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { name, description, team, type } = req.body;
    
    const project = await Project.create({
      name,
      description,
      team,
      lead: req.userId,
      type,
      members: [{ user: req.userId, role: 'lead' }],
    });
    
    res.status(201).json({
      success: true,
      data: { project },
    });
  } catch (error) {
    logger.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create project',
    });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members.user', 'username displayName avatar')
      .populate('team');
    
    if (!project || !project.isMember(req.userId)) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }
    
    res.json({
      success: true,
      data: { project },
    });
  } catch (error) {
    logger.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get project',
    });
  }
});

export default router;
