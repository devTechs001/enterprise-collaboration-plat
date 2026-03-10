import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  conversation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  content: {
    type: String,
    trim: true,
    maxlength: [10000, 'Message too long'],
  },
  type: {
    type: String,
    enum: ['text', 'image', 'file', 'video', 'audio', 'system', 'reaction', 'code'],
    default: 'text',
  },
  attachments: [{
    url: String,
    publicId: String,
    name: String,
    size: Number,
    mimeType: String,
    thumbnail: String,
  }],
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    emoji: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  }],
  parentMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message',
  },
  edited: {
    type: Boolean,
    default: false,
  },
  deleted: {
    type: Boolean,
    default: false,
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    readAt: {
      type: Date,
      default: Date.now,
    },
  }],
  deliveredTo: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  metadata: {
    codeLanguage: String,
    originalContent: String,
    editHistory: [{
      content: String,
      editedAt: {
        type: Date,
        default: Date.now,
      },
    }],
  },
}, {
  timestamps: true,
});

// Index for efficient queries
messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ 'reactions.user': 1 });
messageSchema.index({ mentions: 1 });

// Virtual for checking if current user reacted
messageSchema.virtual('isReactedBy').get(function() {
  return this.reactions.map(r => r.user.toString());
});

// Method to add reaction
messageSchema.methods.addReaction = function(userId, emoji) {
  const existing = this.reactions.find(r => r.user.toString() === userId);
  if (existing) {
    if (existing.emoji === emoji) {
      this.reactions = this.reactions.filter(r => r.user.toString() !== userId);
    } else {
      existing.emoji = emoji;
      existing.createdAt = new Date();
    }
  } else {
    this.reactions.push({ user: userId, emoji });
  }
  return this.save();
};

// Method to mark as read
messageSchema.methods.markRead = function(userId) {
  const existing = this.readBy.find(r => r.user.toString() === userId);
  if (!existing) {
    this.readBy.push({ user: userId, readAt: new Date() });
  }
  return this.save();
};

const Message = mongoose.model('Message', messageSchema);

export default Message;
