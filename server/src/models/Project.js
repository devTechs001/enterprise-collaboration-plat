import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [150, 'Project name too long'],
  },
  description: {
    type: String,
    maxlength: [2000, 'Description too long'],
  },
  key: {
    type: String,
    uppercase: true,
    trim: true,
    maxlength: [10, 'Project key too long'],
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true,
  },
  lead: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  avatar: {
    url: String,
    publicId: String,
  },
  coverImage: {
    url: String,
    publicId: String,
  },
  type: {
    type: String,
    enum: ['scrum', 'kanban', 'hybrid'],
    default: 'kanban',
  },
  status: {
    type: String,
    enum: ['planning', 'active', 'on_hold', 'completed', 'archived'],
    default: 'planning',
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'team'],
    default: 'team',
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    role: {
      type: String,
      enum: ['lead', 'member', 'viewer'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  categories: [{
    name: String,
    color: String,
    icon: String,
  }],
  workflows: [{
    name: String,
    columns: [{
      name: String,
      status: String,
      limit: Number,
      color: String,
    }],
  }],
  settings: {
    allowTaskCreation: { type: Boolean, default: true },
    allowGuestAccess: { type: Boolean, default: false },
    timeTracking: { type: Boolean, default: false },
    sprints: { type: Boolean, default: false },
    ganttChart: { type: Boolean, default: false },
    notifications: {
      taskAssigned: { type: Boolean, default: true },
      taskUpdated: { type: Boolean, default: true },
      taskCompleted: { type: Boolean, default: true },
      dueDateReminder: { type: Boolean, default: true },
    },
  },
  stats: {
    totalTasks: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    inProgressTasks: { type: Number, default: 0 },
    overdueTasks: { type: Number, default: 0 },
    totalHours: { type: Number, default: 0 },
  },
  startDate: Date,
  endDate: Date,
  targetDate: Date,
  budget: {
    amount: Number,
    currency: { type: String, default: 'USD' },
  },
  tags: [String],
  customFields: [{
    name: String,
    type: {
      type: String,
      enum: ['text', 'number', 'date', 'select', 'multi_select', 'user', 'checkbox'],
    },
    options: [String],
    required: { type: Boolean, default: false },
  }],
}, {
  timestamps: true,
});

// Indexes
projectSchema.index({ team: 1, status: 1 });
projectSchema.index({ key: 1 }, { unique: true, sparse: true });
projectSchema.index({ 'members.user': 1 });
projectSchema.index({ name: 'text', description: 'text' });

// Generate key before save
projectSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.key) {
    const words = this.name.split(' ').slice(0, 3);
    this.key = words.map(w => w[0]).join('').toUpperCase();
  }
  next();
});

// Update stats before save
projectSchema.pre('save', async function(next) {
  const Task = mongoose.model('Task');
  const tasks = await Task.find({ project: this._id });
  
  this.stats.totalTasks = tasks.length;
  this.stats.completedTasks = tasks.filter(t => t.status === 'done').length;
  this.stats.inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  this.stats.overdueTasks = tasks.filter(t => {
    return t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done';
  }).length;
  
  next();
});

// Virtual for completion percentage
projectSchema.virtual('completionPercentage').get(function() {
  if (this.stats.totalTasks === 0) return 0;
  return Math.round((this.stats.completedTasks / this.stats.totalTasks) * 100);
});

// Virtual for days remaining
projectSchema.virtual('daysRemaining').get(function() {
  if (!this.targetDate) return null;
  const diff = new Date(this.targetDate) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Method to check if user is member
projectSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.user.toString() === userId);
};

// Method to get member role
projectSchema.methods.getMemberRole = function(userId) {
  const member = this.members.find(m => m.user.toString() === userId);
  return member ? member.role : null;
};

// Method to check permission
projectSchema.methods.hasPermission = function(userId, action) {
  const member = this.members.find(m => m.user.toString() === userId);
  if (!member) return false;
  if (member.role === 'lead') return true;
  if (action === 'view' && this.visibility === 'public') return true;
  return true;
};

const Project = mongoose.model('Project', projectSchema);

export default Project;
