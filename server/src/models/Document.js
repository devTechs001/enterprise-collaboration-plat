import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Document title is required'],
    trim: true,
    maxlength: [500, 'Title too long'],
  },
  content: {
    type: String,
    default: '',
  },
  contentJson: mongoose.Schema.Types.Mixed, // For rich text content
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  folder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DocumentFolder',
  },
  parentDocument: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    permission: {
      type: String,
      enum: ['read', 'write', 'admin'],
      default: 'read',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  type: {
    type: String,
    enum: ['document', 'spreadsheet', 'presentation', 'whiteboard'],
    default: 'document',
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  },
  visibility: {
    type: String,
    enum: ['private', 'team', 'public'],
    default: 'private',
  },
  version: {
    type: Number,
    default: 1,
  },
  versionHistory: [{
    version: Number,
    content: String,
    contentJson: mongoose.Schema.Types.Mixed,
    savedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
    comment: String,
  }],
  activeUsers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    cursor: {
      line: Number,
      column: Number,
    },
    selection: {
      start: Number,
      end: Number,
    },
    color: String,
    lastActive: {
      type: Date,
      default: Date.now,
    },
  }],
  comments: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    content: String,
    position: {
      start: Number,
      end: Number,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
    replies: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      content: String,
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }],
    createdAt: {
      type: Date,
      default: Date.now,
    },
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
  tags: [String],
  emoji: String,
  icon: String,
  color: String,
  starredBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  locked: {
    type: Boolean,
    default: false,
  },
  lockedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  template: {
    type: Boolean,
    default: false,
  },
  wordCount: {
    type: Number,
    default: 0,
  },
  readTime: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

// Indexes
documentSchema.index({ team: 1, type: 1 });
documentSchema.index({ project: 1 });
documentSchema.index({ owner: 1, type: 1 });
documentSchema.index({ folder: 1 });
documentSchema.index({ title: 'text', content: 'text' });
documentSchema.index({ tags: 1 });
documentSchema.index({ status: 1, visibility: 1 });

// Calculate word count and read time before save
documentSchema.pre('save', function(next) {
  const words = this.content ? this.content.trim().split(/\s+/).length : 0;
  this.wordCount = words;
  this.readTime = Math.ceil(words / 200); // Average reading speed
  next();
});

// Virtual for collaborator count
documentSchema.virtual('collaboratorCount').get(function() {
  return this.collaborators.length;
});

// Virtual for active user count
documentSchema.virtual('activeUserCount').get(function() {
  return this.activeUsers.length;
});

// Method to check permission
documentSchema.methods.hasPermission = function(userId, requiredPermission) {
  if (this.owner.toString() === userId) return true;
  
  const collaborator = this.collaborators.find(c => c.user.toString() === userId);
  if (!collaborator) {
    return this.visibility === 'public' && requiredPermission === 'read';
  }
  
  const permissionLevels = { read: 1, write: 2, admin: 3 };
  return permissionLevels[collaborator.permission] >= permissionLevels[requiredPermission];
};

// Method to add version
documentSchema.methods.addVersion = function(userId, content, contentJson, comment) {
  this.versionHistory.push({
    version: this.version,
    content: this.content,
    contentJson: this.contentJson,
    savedBy: userId,
    comment,
  });
  this.content = content;
  this.contentJson = contentJson;
  this.version += 1;
  return this.save();
};

// Method to update active user
documentSchema.methods.updateActiveUser = function(userId, cursor, selection, color) {
  const existing = this.activeUsers.find(u => u.user.toString() === userId);
  if (existing) {
    existing.cursor = cursor;
    existing.selection = selection;
    existing.color = color;
    existing.lastActive = new Date();
  } else {
    this.activeUsers.push({
      user: userId,
      cursor,
      selection,
      color,
      lastActive: new Date(),
    });
  }
  return this.save();
};

// Method to remove inactive users (not active for 5 minutes)
documentSchema.methods.cleanupInactiveUsers = function() {
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  this.activeUsers = this.activeUsers.filter(u => u.lastActive > fiveMinutesAgo);
  return this.save();
};

const Document = mongoose.model('Document', documentSchema);

export default Document;
