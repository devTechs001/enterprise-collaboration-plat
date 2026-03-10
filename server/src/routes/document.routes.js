import express from 'express';
import Document from '../models/Document.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { team, project, type } = req.query;
    
    const query = { owner: req.userId };
    if (team) query.team = team;
    if (project) query.project = project;
    if (type) query.type = type;
    
    const documents = await Document.find(query)
      .populate('owner', 'username displayName avatar')
      .sort({ updatedAt: -1 });
    
    res.json({
      success: true,
      data: { documents },
    });
  } catch (error) {
    logger.error('Get documents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get documents',
    });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, content, team, project, type } = req.body;
    
    const document = await Document.create({
      title,
      content: content || '',
      team,
      project,
      type,
      owner: req.userId,
    });
    
    res.status(201).json({
      success: true,
      data: { document },
    });
  } catch (error) {
    logger.error('Create document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create document',
    });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('owner', 'username displayName avatar')
      .populate('collaborators.user', 'username displayName avatar');
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }
    
    res.json({
      success: true,
      data: { document },
    });
  } catch (error) {
    logger.error('Get document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get document',
    });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, content, contentJson } = req.body;
    
    const document = await Document.findById(req.params.id);
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found',
      });
    }
    
    if (title) document.title = title;
    if (content !== undefined) document.content = content;
    if (contentJson !== undefined) document.contentJson = contentJson;
    
    await document.save();
    
    res.json({
      success: true,
      data: { document },
    });
  } catch (error) {
    logger.error('Update document error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update document',
    });
  }
});

export default router;
