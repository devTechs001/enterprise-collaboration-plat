import { io } from 'socket.io-client';
import { store } from '../store/store';
import {
  setConnected,
  setIO,
  setActiveUsers,
  addActiveUser,
  removeActiveUser,
  setTypingUser,
  removeTypingUser,
} from '../store/slices/socketSlice';
import { addMessage, updateMessage, deleteMessage, addConversation, updateConversation } from '../store/slices/chatSlice';
import { addNotification, updateNotification } from '../store/slices/notificationSlice';
import { updateUser } from '../store/slices/authSlice';

class SocketService {
  constructor() {
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000;
  }

  connect(token) {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    try {
      this.socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:5006', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
      });

      this.socket.on('connect', () => {
        console.log('Socket connected:', this.socket.id);
        store.dispatch(setConnected(true));
        store.dispatch(setIO(this.socket));
        this.reconnectAttempts = 0;

        // Announce online status
        this.socket.emit('user:online');
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Socket disconnected:', reason);
        store.dispatch(setConnected(false));

        if (reason === 'io server disconnect') {
          // Server disconnected, try to reconnect
          this.socket.connect();
        }
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this.reconnectAttempts++;

        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('Max reconnection attempts reached');
        }
      });

      // User status events
      this.socket.on('user:status', (data) => {
        console.log('User status update:', data);
      });

      this.socket.on('user:connected', (data) => {
        console.log('User connected event:', data);
        if (data.activeUsers) {
          store.dispatch(setActiveUsers(data.activeUsers));
        }
      });

      this.socket.on('users:online', (data) => {
        console.log('Online users:', data);
        store.dispatch(setActiveUsers(data.users));
      });

      // Message events
      this.socket.on('message:new', (message) => {
        console.log('New message:', message);
        store.dispatch(addMessage(message));
        store.dispatch(updateConversation({
          _id: message.conversation._id || message.conversation,
          lastMessage: message,
          updatedAt: new Date().toISOString(),
        }));
      });

      this.socket.on('message:updated', (message) => {
        console.log('Message updated:', message);
        store.dispatch(updateMessage(message));
      });

      this.socket.on('message:deleted', (data) => {
        console.log('Message deleted:', data);
        store.dispatch(deleteMessage(data));
      });

      this.socket.on('message:reaction', (data) => {
        console.log('Message reaction:', data);
        store.dispatch(updateMessage({
          _id: data.messageId,
          reactions: data.reactions,
        }));
      });

      this.socket.on('message:read', (data) => {
        console.log('Message read:', data);
      });

      // Typing events
      this.socket.on('typing:start', (data) => {
        console.log('User typing:', data);
        store.dispatch(setTypingUser(data));
      });

      this.socket.on('typing:stop', (data) => {
        console.log('User stopped typing:', data);
        store.dispatch(removeTypingUser(data));
      });

      // Notification events
      this.socket.on('notification:new', (data) => {
        console.log('New notification:', data);
        store.dispatch(addNotification({
          _id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
        }));
      });

      this.socket.on('notification:updated', (data) => {
        console.log('Notification updated:', data);
        store.dispatch(updateNotification(data));
      });

      // Document events
      this.socket.on('document:change', (data) => {
        console.log('Document change:', data);
      });

      this.socket.on('document:saved', (data) => {
        console.log('Document saved:', data);
      });

      // Call events
      this.socket.on('call:incoming', (data) => {
        console.log('Incoming call:', data);
      });

      this.socket.on('call:accepted', (data) => {
        console.log('Call accepted:', data);
      });

      this.socket.on('call:ended', (data) => {
        console.log('Call ended:', data);
      });

      store.dispatch(setIO(this.socket));
    } catch (error) {
      console.error('Failed to connect socket:', error);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      store.dispatch(setConnected(false));
      store.dispatch(setIO(null));
    }
  }

  // Message methods
  sendMessage(conversationId, content, type = 'text', attachments = null, mentions = []) {
    if (this.socket?.connected) {
      this.socket.emit('message:send', {
        conversationId,
        content,
        type,
        attachments,
        mentions,
      });
    }
  }

  editMessage(messageId, content) {
    if (this.socket?.connected) {
      this.socket.emit('message:edit', { messageId, content });
    }
  }

  deleteMessage(messageId) {
    if (this.socket?.connected) {
      this.socket.emit('message:delete', { messageId });
    }
  }

  addReaction(messageId, emoji) {
    if (this.socket?.connected) {
      this.socket.emit('message:react', { messageId, emoji });
    }
  }

  markMessageRead(messageId) {
    if (this.socket?.connected) {
      this.socket.emit('message:read', { messageId });
    }
  }

  // Typing methods
  startTyping(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('typing:start', { conversationId });
    }
  }

  stopTyping(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('typing:stop', { conversationId });
    }
  }

  // Conversation methods
  joinConversation(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('conversation:join', { conversationId });
    }
  }

  leaveConversation(conversationId) {
    if (this.socket?.connected) {
      this.socket.emit('conversation:leave', { conversationId });
    }
  }

  // User status methods
  updateStatus(status) {
    if (this.socket?.connected) {
      this.socket.emit('user:status:update', { status });
    }
  }

  // Document methods
  joinDocument(documentId) {
    if (this.socket?.connected) {
      this.socket.emit('document:join', { documentId });
    }
  }

  leaveDocument(documentId) {
    if (this.socket?.connected) {
      this.socket.emit('document:leave', { documentId });
    }
  }

  sendDocumentChange(documentId, content, contentJson, userId) {
    if (this.socket?.connected) {
      this.socket.emit('document:change', {
        documentId,
        content,
        contentJson,
        userId,
      });
    }
  }

  sendDocumentCursor(documentId, cursor, selection, color) {
    if (this.socket?.connected) {
      this.socket.emit('document:cursor', {
        documentId,
        cursor,
        selection,
        color,
      });
    }
  }

  saveDocument(documentId, content, contentJson) {
    if (this.socket?.connected) {
      this.socket.emit('document:save', { documentId, content, contentJson });
    }
  }

  // Call methods
  initiateCall(targetUserId, type = 'video', conversationId = null) {
    if (this.socket?.connected) {
      this.socket.emit('call:initiate', { targetUserId, type, conversationId });
    }
  }

  acceptCall(callId, fromUserId) {
    if (this.socket?.connected) {
      this.socket.emit('call:accept', { callId, fromUserId });
    }
  }

  rejectCall(callId, fromUserId) {
    if (this.socket?.connected) {
      this.socket.emit('call:reject', { callId, fromUserId });
    }
  }

  endCall(callId, targetUserId) {
    if (this.socket?.connected) {
      this.socket.emit('call:end', { callId, targetUserId });
    }
  }

  // WebRTC signaling
  sendOffer(targetUserId, offer) {
    if (this.socket?.connected) {
      this.socket.emit('webrtc:offer', { targetUserId, offer });
    }
  }

  sendAnswer(targetUserId, answer) {
    if (this.socket?.connected) {
      this.socket.emit('webrtc:answer', { targetUserId, answer });
    }
  }

  sendIceCandidate(targetUserId, candidate) {
    if (this.socket?.connected) {
      this.socket.emit('webrtc:ice-candidate', { targetUserId, candidate });
    }
  }

  // Notification methods
  subscribeToNotifications() {
    if (this.socket?.connected) {
      this.socket.emit('notifications:subscribe');
    }
  }

  markNotificationRead(notificationId) {
    if (this.socket?.connected) {
      this.socket.emit('notification:read', { notificationId });
    }
  }

  markAllNotificationsRead() {
    if (this.socket?.connected) {
      this.socket.emit('notifications:read-all');
    }
  }

  getSocket() {
    return this.socket;
  }

  isConnected() {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
export default socketService;
