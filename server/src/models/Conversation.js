import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['direct', 'group', 'channel', 'thread'],
    required: true,
  },
  name: {
    type: String,
    trim: true,
  },
  description: {
    type: String,
    maxlength: [500, 'Description too long'],
  },
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    role: {
      type: String,
      enum: ['member', 'admin', 'moderator'],
      default: 'member',
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    lastReadMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
    },
    unreadCount: {
      type: Number,
      default: 0,
    },
    isMuted: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    customNotificationSound: String,
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  parentConversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
  },
  team: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
  },
  avatar: {
    url: String,
    publicId: String,
  },
  settings: {
    isPrivate: { type: Boolean, default: false },
    allowInvites: { type: Boolean, default: true },
    allowMessagesFromNonMembers: { type: Boolean, default: false },
    slowMode: { type: Number, default: 0 }, // seconds between messages
    maxParticipants: { type: Number, default: 100 },
  },
  metadata: {
    topic: String,
    tags: [String],
    color: String,
    icon: String,
  },
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  },
  messageCount: {
    type: Number,
    default: 0,
  },
  pinnedMessages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  }],
}, {
  timestamps: true,
});

// Indexes
conversationSchema.index({ type: 1, createdAt: -1 });
conversationSchema.index({ 'participants.user': 1 });
conversationSchema.index({ team: 1, type: 1 });
conversationSchema.index({ project: 1, type: 1 });
conversationSchema.index({ name: 'text', description: 'text' });

// Virtual for participant count
conversationSchema.virtual('participantCount').get(function() {
  return this.participants.length;
});

// Method to check if user is participant
conversationSchema.methods.isParticipant = function(userId) {
  return this.participants.some(p => p.user.toString() === userId);
};

// Method to add participant
conversationSchema.methods.addParticipant = function(userId, role = 'member') {
  if (!this.isParticipant(userId)) {
    this.participants.push({ user: userId, role });
  }
  return this.save();
};

// Method to remove participant
conversationSchema.methods.removeParticipant = function(userId) {
  this.participants = this.participants.filter(p => p.user.toString() !== userId);
  return this.save();
};

// Method to update last read message
conversationSchema.methods.updateLastRead = function(userId, messageId) {
  const participant = this.participants.find(p => p.user.toString() === userId);
  if (participant) {
    participant.lastReadMessage = messageId;
    participant.unreadCount = 0;
  }
  return this.save();
};

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
