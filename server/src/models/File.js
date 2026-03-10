import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'File name is required'],
    trim: true,
  },
  originalName: {
    type: String,
    trim: true,
  },
  description: String,
  url: {
    type: String,
    required: true,
  },
  publicId: {
    type: String,
    required: true,
  },
  thumbnailUrl: String,
  thumbnailPublicId: String,
  size: {
    type: Number,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    enum: ['image', 'video', 'audio', 'document', 'archive', 'code', 'other'],
    default: 'other',
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  },
  folder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FileFolder',
  },
  parentFile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
  },
  versions: [{
    url: String,
    publicId: String,
    size: Number,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
    versionNumber: Number,
  }],
  metadata: {
    width: Number,
    height: Number,
    duration: Number,
    format: String,
    codec: String,
    resolution: String,
    exif: mongoose.Schema.Types.Mixed,
  },
  tags: [String],
  isPublic: {
    type: Boolean,
    default: false,
  },
  downloadCount: {
    type: Number,
    default: 0,
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  access: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    permission: {
      type: String,
      enum: ['view', 'edit', 'download'],
      default: 'view',
    },
    grantedAt: {
      type: Date,
      default: Date.now,
    },
    grantedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  }],
  expiresAt: Date,
  password: String,
  virusScanned: {
    type: Boolean,
    default: false,
  },
  virusScanStatus: {
    type: String,
    enum: ['pending', 'scanning', 'clean', 'infected'],
    default: 'pending',
  },
  deleted: {
    type: Boolean,
    default: false,
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Indexes
fileSchema.index({ uploadedBy: 1, createdAt: -1 });
fileSchema.index({ team: 1, category: 1 });
fileSchema.index({ project: 1 });
fileSchema.index({ conversation: 1 });
fileSchema.index({ category: 1, createdAt: -1 });
fileSchema.index({ name: 'text', description: 'text' });
fileSchema.index({ tags: 1 });

// Virtual for file extension
fileSchema.virtual('extension').get(function() {
  return this.name.split('.').pop()?.toLowerCase();
});

// Virtual for formatted size
fileSchema.virtual('formattedSize').get(function() {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = this.size;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
});

// Method to increment download count
fileSchema.methods.incrementDownload = function() {
  this.downloadCount += 1;
  return this.save();
};

// Method to increment view count
fileSchema.methods.incrementView = function() {
  this.viewCount += 1;
  return this.save();
};

// Method to add version
fileSchema.methods.addVersion = function(userId, url, publicId, size) {
  const versionNumber = this.versions.length + 1;
  this.versions.push({
    url,
    publicId,
    size,
    uploadedBy: userId,
    versionNumber,
  });
  return this.save();
};

// Method to check access
fileSchema.methods.hasAccess = function(userId, permission = 'view') {
  if (this.isPublic) return true;
  if (this.uploadedBy.toString() === userId) return true;
  
  const access = this.access.find(a => a.user.toString() === userId);
  if (!access) return false;
  
  const permissionLevels = { view: 1, edit: 2, download: 3 };
  return permissionLevels[access.permission] >= permissionLevels[permission];
};

const File = mongoose.model('File', fileSchema);

export default File;
