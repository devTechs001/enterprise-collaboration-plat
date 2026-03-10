import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: [
      'message',
      'mention',
      'reaction',
      'task_assigned',
      'task_updated',
      'task_due',
      'project_invite',
      'team_invite',
      'document_shared',
      'document_comment',
      'file_uploaded',
      'call_invitation',
      'system',
    ],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  data: mongoose.Schema.Types.Mixed,
  action: {
    type: {
      type: String,
    },
    url: String,
    label: String,
  },
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  target: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'targetModel',
  },
  targetModel: {
    type: String,
    enum: ['Message', 'Task', 'Project', 'Team', 'Document', 'Conversation'],
  },
  read: {
    type: Boolean,
    default: false,
  },
  readAt: Date,
  delivered: {
    type: Boolean,
    default: false,
  },
  deliveredAt: Date,
  clicked: {
    type: Boolean,
    default: false,
  },
  clickedAt: Date,
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal',
  },
  channel: {
    type: String,
    enum: ['in_app', 'email', 'push', 'sms'],
    default: 'in_app',
  },
  expiresAt: Date,
}, {
  timestamps: true,
});

// Indexes
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ type: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Method to mark as read
notificationSchema.methods.markRead = function() {
  this.read = true;
  this.readAt = new Date();
  return this.save();
};

// Method to mark as delivered
notificationSchema.methods.markDelivered = function() {
  this.delivered = true;
  this.deliveredAt = new Date();
  return this.save();
};

// Method to mark as clicked
notificationSchema.methods.markClicked = function() {
  this.clicked = true;
  this.clickedAt = new Date();
  return this.save();
};

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
