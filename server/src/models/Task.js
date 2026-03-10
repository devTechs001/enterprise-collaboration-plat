import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: [200, 'Title too long'],
  },
  description: {
    type: String,
    maxlength: [5000, 'Description too long'],
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
    index: true,
  },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'review', 'done', 'archived'],
    default: 'todo',
    index: true,
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
    index: true,
  },
  assignees: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  labels: [{
    name: String,
    color: String,
  }],
  dueDate: Date,
  startDate: Date,
  completedAt: Date,
  estimatedHours: Number,
  actualHours: Number,
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  parentTask: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  },
  subtasks: [{
    title: String,
    completed: { type: Boolean, default: false },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    dueDate: Date,
  }],
  attachments: [{
    url: String,
    publicId: String,
    name: String,
    size: Number,
    mimeType: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  comments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
  }],
  activityLog: [{
    type: {
      type: String,
      enum: ['created', 'updated', 'status_change', 'assignee_change', 'comment', 'attachment'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    description: String,
    metadata: mongoose.Schema.Types.Mixed,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  }],
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  }],
  tags: [String],
  customFields: mongoose.Schema.Types.Mixed,
  position: {
    type: Number,
    index: true,
  },
  column: {
    type: String,
    default: 'todo',
  },
  sprint: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Sprint',
  },
}, {
  timestamps: true,
});

// Indexes
taskSchema.index({ project: 1, status: 1, position: 1 });
taskSchema.index({ project: 1, dueDate: 1 });
taskSchema.index({ assignees: 1, status: 1 });
taskSchema.index({ title: 'text', description: 'text' });

// Virtual for completion percentage
taskSchema.virtual('completionPercentage').get(function() {
  if (this.subtasks.length === 0) return this.progress;
  const completed = this.subtasks.filter(s => s.completed).length;
  return Math.round((completed / this.subtasks.length) * 100);
});

// Virtual for overdue status
taskSchema.virtual('isOverdue').get(function() {
  return this.dueDate && new Date(this.dueDate) < new Date() && this.status !== 'done';
});

// Method to add activity log
taskSchema.methods.addActivity = function(type, user, description, metadata = {}) {
  this.activityLog.push({ type, user, description, metadata });
  return this.save();
};

// Method to update progress based on subtasks
taskSchema.methods.updateProgress = function() {
  if (this.subtasks.length > 0) {
    const completed = this.subtasks.filter(s => s.completed).length;
    this.progress = Math.round((completed / this.subtasks.length) * 100);
  }
  return this.save();
};

// Method to mark as complete
taskSchema.methods.markComplete = function() {
  this.status = 'done';
  this.completedAt = new Date();
  this.progress = 100;
  if (this.subtasks.length > 0) {
    this.subtasks.forEach(s => s.completed = true);
  }
  return this.save();
};

const Task = mongoose.model('Task', taskSchema);

export default Task;
