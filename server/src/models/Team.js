import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Team name is required'],
    trim: true,
    maxlength: [100, 'Team name too long'],
  },
  description: {
    type: String,
    maxlength: [1000, 'Description too long'],
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true,
  },
  avatar: {
    url: String,
    publicId: String,
  },
  coverImage: {
    url: String,
    publicId: String,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'member', 'viewer'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'suspended'],
      default: 'active',
    },
    permissions: {
      canInvite: { type: Boolean, default: false },
      canCreateChannels: { type: Boolean, default: false },
      canManageProjects: { type: Boolean, default: false },
      canDeleteMessages: { type: Boolean, default: false },
      canManageMembers: { type: Boolean, default: false },
    },
  }],
  channels: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
  }],
  projects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  }],
  settings: {
    isPrivate: { type: Boolean, default: false },
    requireApprovalToJoin: { type: Boolean, default: true },
    allowMemberInvites: { type: Boolean, default: false },
    defaultChannelPermissions: {
      canPost: { type: Boolean, default: true },
      canReact: { type: Boolean, default: true },
      canUploadFiles: { type: Boolean, default: true },
    },
  },
  stats: {
    totalMembers: { type: Number, default: 0 },
    totalChannels: { type: Number, default: 0 },
    totalProjects: { type: Number, default: 0 },
    totalMessages: { type: Number, default: 0 },
  },
  inviteCode: {
    type: String,
    unique: true,
  },
  pendingInvites: [{
    email: String,
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    invitedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: Date,
    role: {
      type: String,
      enum: ['admin', 'member', 'viewer'],
      default: 'member',
    },
  }],
}, {
  timestamps: true,
});

// Indexes
teamSchema.index({ slug: 1 });
teamSchema.index({ owner: 1 });
teamSchema.index({ 'members.user': 1 });
teamSchema.index({ name: 'text', description: 'text' });

// Generate slug before save
teamSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.isModified('slug')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

// Update stats before save
teamSchema.pre('save', function(next) {
  this.stats.totalMembers = this.members.length;
  this.stats.totalChannels = this.channels.length;
  this.stats.totalProjects = this.projects.length;
  next();
});

// Method to check if user is member
teamSchema.methods.isMember = function(userId) {
  return this.members.some(m => m.user.toString() === userId && m.status === 'active');
};

// Method to get member role
teamSchema.methods.getMemberRole = function(userId) {
  const member = this.members.find(m => m.user.toString() === userId);
  return member ? member.role : null;
};

// Method to check permission
teamSchema.methods.hasPermission = function(userId, permission) {
  const member = this.members.find(m => m.user.toString() === userId);
  if (!member) return false;
  if (member.role === 'owner' || member.role === 'admin') return true;
  return member.permissions[permission] || false;
};

const Team = mongoose.model('Team', teamSchema);

export default Team;
