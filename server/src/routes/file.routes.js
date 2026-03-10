import express from 'express';
import File from '../models/File.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { team, project, category } = req.query;
    
    const query = { uploadedBy: req.userId, deleted: false };
    if (team) query.team = team;
    if (project) query.project = project;
    if (category) query.category = category;
    
    const files = await File.find(query)
      .populate('uploadedBy', 'username displayName avatar')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: { files },
    });
  } catch (error) {
    logger.error('Get files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get files',
    });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const file = await File.findById(req.params.id)
      .populate('uploadedBy', 'username displayName avatar');
    
    if (!file || file.deleted) {
      return res.status(404).json({
        success: false,
        message: 'File not found',
      });
    }
    
    res.json({
      success: true,
      data: { file },
    });
  } catch (error) {
    logger.error('Get file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get file',
    });
  }
});

export default router;
