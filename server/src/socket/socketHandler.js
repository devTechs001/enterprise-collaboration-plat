import logger from '../utils/logger.js';
import { verifyToken } from '../utils/helpers.js';
import User from '../models/User.js';
import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';
import Document from '../models/Document.js';
import Notification from '../models/Notification.js';

// Store active users and their socket IDs
const activeUsers = new Map(); // userId -> Set of socketIds
const socketToUser = new Map(); // socketId -> userId
const typingUsers = new Map(); // conversationId -> Map(userId -> timeout)
const activeDocuments = new Map(); // documentId -> Set of socketIds

export const initializeSocket = (io) => {
  // Middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }
      
      const decoded = verifyToken(token);
      if (!decoded || !decoded.userId) {
        return next(new Error('Invalid token'));
      }
      
      // Verify user exists and is active
      const user = await User.findById(decoded.userId).select('-password');
      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }
      
      socket.userId = decoded.userId;
      socket.user = user;
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`User connected: ${socket.userId}`);
    
    handleUserConnection(socket, io);
    handleMessaging(socket, io);
    handleTyping(socket, io);
    handlePresence(socket, io);
    handleDocuments(socket, io);
    handleCalls(socket, io);
    handleNotifications(socket, io);
    
    socket.on('disconnect', () => {
      handleUserDisconnect(socket, io);
    });
    
    socket.on('error', (error) => {
      logger.error(`Socket error for user ${socket.userId}:`, error);
    });
  });
};

const handleUserConnection = (socket, io) => {
  socket.on('user:online', async () => {
    try {
      // Add to active users
      if (!activeUsers.has(socket.userId)) {
        activeUsers.set(socket.userId, new Set());
      }
      activeUsers.get(socket.userId).add(socket.id);
      socketToUser.set(socket.id, socket.userId);
      
      // Update user status in database
      await User.findByIdAndUpdate(socket.userId, {
        status: 'online',
        lastSeen: new Date(),
      });
      
      // Get user's conversations
      const conversations = await Conversation.find({
        'participants.user': socket.userId,
      }).populate('participants.user', 'username displayName avatar status');
      
      // Join conversation rooms
      conversations.forEach(conv => {
        socket.join(`conversation:${conv._id}`);
      });
      
      // Join team rooms
      const user = await User.findById(socket.userId).populate('teams');
      if (user && user.teams) {
        user.teams.forEach(team => {
          socket.join(`team:${team._id}`);
        });
      }
      
      // Broadcast user status
      io.emit('user:status', {
        userId: socket.userId,
        status: 'online',
        lastSeen: new Date(),
      });
      
      socket.emit('user:connected', {
        success: true,
        activeUsers: Array.from(activeUsers.keys()),
      });
      
      logger.info(`User ${socket.userId} is now online`);
    } catch (error) {
      logger.error('Error handling user online:', error);
    }
  });
};

const handleUserDisconnect = async (socket, io) => {
  try {
    const userId = socketToUser.get(socket.id);
    if (!userId) return;
    
    // Remove from active users
    const userSockets = activeUsers.get(userId);
    if (userSockets) {
      userSockets.delete(socket.id);
      
      if (userSockets.size === 0) {
        activeUsers.delete(userId);
        socketToUser.delete(socket.id);
        
        // Update user status
        await User.findByIdAndUpdate(userId, {
          status: 'offline',
          lastSeen: new Date(),
        });
        
        // Broadcast user status
        io.emit('user:status', {
          userId,
          status: 'offline',
          lastSeen: new Date(),
        });
        
        logger.info(`User ${userId} is now offline`);
      }
    }
    
    // Clean up typing indicators
    typingUsers.forEach((usersMap, convId) => {
      if (usersMap.has(userId)) {
        clearTimeout(usersMap.get(userId));
        usersMap.delete(userId);
        io.to(`conversation:${convId}`).emit('typing:stop', {
          conversationId: convId,
          userId,
        });
      }
    });
    
    // Remove from active documents
    activeDocuments.forEach((sockets, docId) => {
      if (sockets.has(socket.id)) {
        sockets.delete(socket.id);
        io.to(`document:${docId}`).emit('document:user-left', {
          documentId: docId,
          userId,
        });
      }
    });
    
  } catch (error) {
    logger.error('Error handling user disconnect:', error);
  }
};

const handleMessaging = (socket, io) => {
  // Join conversation
  socket.on('conversation:join', async (data) => {
    try {
      const { conversationId } = data;
      socket.join(`conversation:${conversationId}`);
      logger.info(`User ${socket.userId} joined conversation ${conversationId}`);
    } catch (error) {
      logger.error('Error joining conversation:', error);
    }
  });
  
  // Leave conversation
  socket.on('conversation:leave', (data) => {
    const { conversationId } = data;
    socket.leave(`conversation:${conversationId}`);
  });
  
  // Send message
  socket.on('message:send', async (data) => {
    try {
      const { conversationId, content, type, attachments, parentMessage, mentions } = data;
      
      // Create message
      const message = await Message.create({
        conversation: conversationId,
        sender: socket.userId,
        content,
        type: type || 'text',
        attachments,
        parentMessage,
        mentions,
      });
      
      // Update conversation last message
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: message._id,
        $inc: { messageCount: 1 },
      });
      
      // Populate sender info
      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'username displayName avatar status')
        .populate('mentions', 'username displayName avatar');
      
      // Broadcast to conversation
      io.to(`conversation:${conversationId}`).emit('message:new', populatedMessage);
      
      // Send notifications to mentioned users
      if (mentions && mentions.length > 0) {
        mentions.forEach(mentionedUserId => {
          if (mentionedUserId !== socket.userId) {
            Notification.create({
              recipient: mentionedUserId,
              type: 'mention',
              title: 'You were mentioned',
              message: `${socket.user.displayName} mentioned you in a message`,
              data: { messageId: message._id, conversationId },
              actor: socket.userId,
              target: message._id,
              targetModel: 'Message',
            });
            
            io.to(`user:${mentionedUserId}`).emit('notification:new', {
              type: 'mention',
              data: { messageId: message._id, conversationId },
            });
          }
        });
      }
      
      logger.info(`Message sent in conversation ${conversationId}`);
    } catch (error) {
      logger.error('Error sending message:', error);
      socket.emit('message:error', { error: error.message });
    }
  });
  
  // Edit message
  socket.on('message:edit', async (data) => {
    try {
      const { messageId, content } = data;
      
      const message = await Message.findById(messageId);
      if (!message || message.sender.toString() !== socket.userId) {
        return socket.emit('message:error', { error: 'Message not found or unauthorized' });
      }
      
      // Store edit history
      if (!message.metadata.editHistory) {
        message.metadata.editHistory = [];
      }
      message.metadata.editHistory.push({
        content: message.content,
        editedAt: new Date(),
      });
      
      message.content = content;
      message.edited = true;
      await message.save();
      
      const updatedMessage = await Message.findById(messageId)
        .populate('sender', 'username displayName avatar');
      
      io.to(`conversation:${message.conversation}`).emit('message:updated', updatedMessage);
    } catch (error) {
      logger.error('Error editing message:', error);
    }
  });
  
  // Delete message
  socket.on('message:delete', async (data) => {
    try {
      const { messageId } = data;
      
      const message = await Message.findById(messageId);
      if (!message || message.sender.toString() !== socket.userId) {
        return socket.emit('message:error', { error: 'Message not found or unauthorized' });
      }
      
      message.deleted = true;
      message.content = '[Message deleted]';
      await message.save();
      
      io.to(`conversation:${message.conversation}`).emit('message:deleted', {
        messageId,
        conversationId: message.conversation,
      });
    } catch (error) {
      logger.error('Error deleting message:', error);
    }
  });
  
  // Add reaction
  socket.on('message:react', async (data) => {
    try {
      const { messageId, emoji } = data;
      
      const message = await Message.findById(messageId);
      if (!message) {
        return socket.emit('message:error', { error: 'Message not found' });
      }
      
      await message.addReaction(socket.userId, emoji);
      
      const updatedMessage = await Message.findById(messageId)
        .populate('reactions.user', 'username displayName avatar');
      
      io.to(`conversation:${message.conversation}`).emit('message:reaction', {
        messageId,
        reactions: updatedMessage.reactions,
      });
    } catch (error) {
      logger.error('Error adding reaction:', error);
    }
  });
  
  // Mark message as read
  socket.on('message:read', async (data) => {
    try {
      const { messageId } = data;
      
      const message = await Message.findById(messageId);
      if (!message) return;
      
      await message.markRead(socket.userId);
      
      io.to(`conversation:${message.conversation}`).emit('message:read', {
        messageId,
        userId: socket.userId,
        readAt: new Date(),
      });
    } catch (error) {
      logger.error('Error marking message as read:', error);
    }
  });
};

const handleTyping = (socket, io) => {
  socket.on('typing:start', (data) => {
    const { conversationId } = data;
    
    if (!typingUsers.has(conversationId)) {
      typingUsers.set(conversationId, new Map());
    }
    
    const convTyping = typingUsers.get(conversationId);
    
    // Clear existing timeout
    if (convTyping.has(socket.userId)) {
      clearTimeout(convTyping.get(socket.userId));
    }
    
    // Set new timeout (3 seconds)
    const timeout = setTimeout(() => {
      convTyping.delete(socket.userId);
      io.to(`conversation:${conversationId}`).emit('typing:stop', {
        conversationId,
        userId: socket.userId,
      });
    }, 3000);
    
    convTyping.set(socket.userId, timeout);
    
    socket.to(`conversation:${conversationId}`).emit('typing:start', {
      conversationId,
      userId: socket.userId,
      user: {
        id: socket.userId,
        name: socket.user.displayName || socket.user.username,
        avatar: socket.user.avatar,
      },
    });
  });
  
  socket.on('typing:stop', (data) => {
    const { conversationId } = data;
    
    if (typingUsers.has(conversationId)) {
      const convTyping = typingUsers.get(conversationId);
      if (convTyping.has(socket.userId)) {
        clearTimeout(convTyping.get(socket.userId));
        convTyping.delete(socket.userId);
      }
    }
    
    socket.to(`conversation:${conversationId}`).emit('typing:stop', {
      conversationId,
      userId: socket.userId,
    });
  });
};

const handlePresence = (socket, io) => {
  // Get online users
  socket.on('users:online', () => {
    socket.emit('users:online', {
      users: Array.from(activeUsers.keys()),
    });
  });
  
  // Get user status
  socket.on('user:status:get', async (data) => {
    try {
      const { userId } = data;
      const user = await User.findById(userId).select('status lastSeen');
      
      socket.emit('user:status', {
        userId,
        status: user?.status || 'offline',
        lastSeen: user?.lastSeen,
      });
    } catch (error) {
      logger.error('Error getting user status:', error);
    }
  });
  
  // Update user status
  socket.on('user:status:update', async (data) => {
    try {
      const { status } = data;
      
      await User.findByIdAndUpdate(socket.userId, {
        status,
        lastSeen: status === 'online' ? new Date() : undefined,
      });
      
      io.emit('user:status', {
        userId: socket.userId,
        status,
        lastSeen: new Date(),
      });
    } catch (error) {
      logger.error('Error updating user status:', error);
    }
  });
};

const handleDocuments = (socket, io) => {
  // Join document room
  socket.on('document:join', async (data) => {
    try {
      const { documentId } = data;
      
      socket.join(`document:${documentId}`);
      
      if (!activeDocuments.has(documentId)) {
        activeDocuments.set(documentId, new Set());
      }
      activeDocuments.get(documentId).add(socket.id);
      
      // Update active users in document
      const document = await Document.findById(documentId)
        .populate('activeUsers.user', 'username displayName avatar');
      
      io.to(`document:${documentId}`).emit('document:users', {
        documentId,
        users: document?.activeUsers || [],
      });
      
      logger.info(`User ${socket.userId} joined document ${documentId}`);
    } catch (error) {
      logger.error('Error joining document:', error);
    }
  });
  
  // Leave document room
  socket.on('document:leave', (data) => {
    const { documentId } = data;
    socket.leave(`document:${documentId}`);
    
    if (activeDocuments.has(documentId)) {
      activeDocuments.get(documentId).delete(socket.id);
    }
  });
  
  // Document content changes
  socket.on('document:change', async (data) => {
    try {
      const { documentId, content, contentJson, userId } = data;
      
      // Broadcast to other users in document
      socket.to(`document:${documentId}`).emit('document:change', {
        documentId,
        content,
        contentJson,
        userId,
        timestamp: new Date(),
      });
    } catch (error) {
      logger.error('Error handling document change:', error);
    }
  });
  
  // Cursor position
  socket.on('document:cursor', (data) => {
    const { documentId, cursor, selection, color } = data;
    
    socket.to(`document:${documentId}`).emit('document:cursor', {
      documentId,
      userId: socket.userId,
      cursor,
      selection,
      color,
      user: {
        name: socket.user.displayName || socket.user.username,
        avatar: socket.user.avatar,
      },
    });
  });
  
  // Save document
  socket.on('document:save', async (data) => {
    try {
      const { documentId, content, contentJson } = data;
      
      const document = await Document.findById(documentId);
      if (!document) {
        return socket.emit('document:error', { error: 'Document not found' });
      }
      
      document.content = content;
      document.contentJson = contentJson;
      await document.save();
      
      io.to(`document:${documentId}`).emit('document:saved', {
        documentId,
        savedBy: socket.userId,
        timestamp: new Date(),
      });
      
      logger.info(`Document ${documentId} saved`);
    } catch (error) {
      logger.error('Error saving document:', error);
      socket.emit('document:error', { error: error.message });
    }
  });
};

const handleCalls = (socket, io) => {
  // Call signaling
  socket.on('call:initiate', (data) => {
    const { targetUserId, type, conversationId } = data;
    
    io.to(`user:${targetUserId}`).emit('call:incoming', {
      from: socket.userId,
      fromUser: {
        name: socket.user.displayName || socket.user.username,
        avatar: socket.user.avatar,
      },
      type,
      conversationId,
      timestamp: new Date(),
    });
  });
  
  socket.on('call:accept', (data) => {
    const { callId, fromUserId } = data;
    
    io.to(`user:${fromUserId}`).emit('call:accepted', {
      callId,
      acceptedBy: socket.userId,
    });
  });
  
  socket.on('call:reject', (data) => {
    const { callId, fromUserId } = data;
    
    io.to(`user:${fromUserId}`).emit('call:rejected', {
      callId,
      rejectedBy: socket.userId,
    });
  });
  
  socket.on('call:end', (data) => {
    const { callId, targetUserId } = data;
    
    if (targetUserId) {
      io.to(`user:${targetUserId}`).emit('call:ended', {
        callId,
        endedBy: socket.userId,
      });
    }
  });
  
  // WebRTC signaling
  socket.on('webrtc:offer', (data) => {
    const { targetUserId, offer } = data;
    
    io.to(`user:${targetUserId}`).emit('webrtc:offer', {
      from: socket.userId,
      offer,
    });
  });
  
  socket.on('webrtc:answer', (data) => {
    const { targetUserId, answer } = data;
    
    io.to(`user:${targetUserId}`).emit('webrtc:answer', {
      from: socket.userId,
      answer,
    });
  });
  
  socket.on('webrtc:ice-candidate', (data) => {
    const { targetUserId, candidate } = data;
    
    io.to(`user:${targetUserId}`).emit('webrtc:ice-candidate', {
      from: socket.userId,
      candidate,
    });
  });
};

const handleNotifications = (socket, io) => {
  // Join user-specific room
  socket.on('notifications:subscribe', () => {
    socket.join(`user:${socket.userId}`);
  });
  
  // Mark notification as read
  socket.on('notification:read', async (data) => {
    try {
      const { notificationId } = data;
      
      const notification = await Notification.findById(notificationId);
      if (notification && notification.recipient.toString() === socket.userId) {
        await notification.markRead();
        
        socket.emit('notification:updated', {
          notificationId,
          read: true,
          readAt: new Date(),
        });
      }
    } catch (error) {
      logger.error('Error marking notification as read:', error);
    }
  });
  
  // Mark all notifications as read
  socket.on('notifications:read-all', async () => {
    try {
      await Notification.updateMany(
        { recipient: socket.userId, read: false },
        { read: true, readAt: new Date() }
      );
      
      socket.emit('notifications:all-read');
    } catch (error) {
      logger.error('Error marking all notifications as read:', error);
    }
  });
};

// Export for use in routes
export const getActiveUsers = () => Array.from(activeUsers.keys());
export const isUserOnline = (userId) => activeUsers.has(userId);
export const notifyUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data);
};
