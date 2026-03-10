import express from 'express';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const { project, status, assignee } = req.query;
    
    const query = {};
    if (project) query.project = project;
    if (status) query.status = status;
    if (assignee) query.assignees = assignee;
    
    const tasks = await Task.find(query)
      .populate('assignees', 'username displayName avatar')
      .populate('reporter', 'username displayName avatar')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: { tasks },
    });
  } catch (error) {
    logger.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get tasks',
    });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, project, priority, assignees, dueDate } = req.body;
    
    const task = await Task.create({
      title,
      description,
      project,
      priority,
      assignees,
      reporter: req.userId,
      dueDate,
    });
    
    await task.populate('assignees', 'username displayName avatar');
    
    res.status(201).json({
      success: true,
      data: { task },
    });
  } catch (error) {
    logger.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
    });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'username displayName avatar')
      .populate('reporter', 'username displayName avatar');
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }
    
    res.json({
      success: true,
      data: { task },
    });
  } catch (error) {
    logger.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get task',
    });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, description, status, priority, assignees, dueDate, progress } = req.body;
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }
    
    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assignees) task.assignees = assignees;
    if (dueDate) task.dueDate = dueDate;
    if (progress !== undefined) task.progress = progress;
    
    await task.save();
    await task.populate('assignees', 'username displayName avatar');
    
    res.json({
      success: true,
      data: { task },
    });
  } catch (error) {
    logger.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
    });
  }
});

export default router;
