import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Paperclip,
  Smile,
  MoreVertical,
  Phone,
  Video,
  Search,
  ChevronLeft,
  Image,
  File,
  X,
} from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';

import { socketService } from '../../services/socket.service';
import { getMessages, setCurrentConversation, addMessage } from '../../store/slices/chatSlice';

const Messages = () => {
  const { conversationId } = useParams();
  const dispatch = useDispatch();
  const { conversations, currentConversation, messages } = useSelector((state) => state.chat);
  const { user, token } = useSelector((state) => state.auth);
  const { typingUsers } = useSelector((state) => state.socket);
  
  const [messageInput, setMessageInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (conversationId) {
      dispatch(getMessages({ conversationId }));
      dispatch(setCurrentConversation({ _id: conversationId }));
      socketService.joinConversation(conversationId);
    }
  }, [conversationId, dispatch]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTyping = (e) => {
    setMessageInput(e.target.value);
    
    if (!isTyping && conversationId) {
      setIsTyping(true);
      socketService.startTyping(conversationId);
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      if (conversationId) {
        socketService.stopTyping(conversationId);
        setIsTyping(false);
      }
    }, 1000);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !conversationId) return;
    
    const newMessage = {
      conversation: conversationId,
      sender: {
        _id: user._id,
        username: user.username,
        displayName: user.displayName,
        avatar: user.avatar,
      },
      content: messageInput,
      type: 'text',
      createdAt: new Date().toISOString(),
      reactions: [],
    };
    
    socketService.sendMessage(conversationId, messageInput);
    setMessageInput('');
    setShowEmojiPicker(false);
  };

  const handleEmojiClick = (emoji) => {
    setMessageInput((prev) => prev + emoji.emoji);
  };

  const currentTypingUsers = typingUsers[conversationId] || {};

  return (
    <div className="h-[calc(100vh-12rem)] flex gap-4">
      {/* Conversations List */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-80 card p-0 overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 border-b border-secondary-100">
          <h2 className="text-lg font-semibold text-secondary-900 mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={16} />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => (
            <button
              key={conv._id}
              onClick={() => dispatch(setCurrentConversation(conv))}
              className={`w-full p-4 flex items-center gap-3 hover:bg-secondary-50 transition-colors ${
                currentConversation?._id === conv._id ? 'bg-primary-50' : ''
              }`}
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-semibold">
                    {conv.name?.[0] || conv.participants?.[0]?.user?.displayName?.[0] || '?'}
                  </span>
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-success-500 border-2 border-white rounded-full" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-medium text-secondary-900 truncate">
                  {conv.name || conv.participants?.[0]?.user?.displayName || 'Unknown'}
                </p>
                <p className="text-sm text-secondary-500 truncate">
                  {conv.lastMessage?.content || 'No messages yet'}
                </p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Chat Area */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex-1 card p-0 overflow-hidden flex flex-col"
      >
        {conversationId ? (
          <>
            {/* Chat Header */}
            <div className="h-16 px-4 border-b border-secondary-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                  <span className="text-primary-600 font-semibold">
                    {conversations.find(c => c._id === conversationId)?.name?.[0] || '?'}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-secondary-900">
                    {conversations.find(c => c._id === conversationId)?.name || 'Conversation'}
                  </h3>
                  <p className="text-xs text-secondary-500">
                    {Object.keys(currentTypingUsers).length > 0
                      ? 'Someone is typing...'
                      : 'Active now'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 rounded-lg hover:bg-secondary-50">
                  <Phone size={18} className="text-secondary-600" />
                </button>
                <button className="p-2 rounded-lg hover:bg-secondary-50">
                  <Video size={18} className="text-secondary-600" />
                </button>
                <button className="p-2 rounded-lg hover:bg-secondary-50">
                  <MoreVertical size={18} className="text-secondary-600" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.sender._id === user._id ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-md lg:max-w-lg ${
                    message.sender._id === user._id
                      ? 'bg-primary-500 text-white rounded-2xl rounded-br-sm'
                      : 'bg-secondary-100 text-secondary-900 rounded-2xl rounded-bl-sm'
                  } px-4 py-2.5 shadow-sm`}>
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-1 ${
                      message.sender._id === user._id ? 'text-white/70' : 'text-secondary-500'
                    }`}>
                      {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-secondary-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="p-2 rounded-lg hover:bg-secondary-50"
                >
                  <Paperclip size={18} className="text-secondary-600" />
                </button>
                <button
                  type="button"
                  className="p-2 rounded-lg hover:bg-secondary-50"
                >
                  <Image size={18} className="text-secondary-600" />
                </button>
                
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={handleTyping}
                    placeholder="Type a message..."
                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                  />
                  <AnimatePresence>
                    {showEmojiPicker && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-full right-0 mb-2"
                      >
                        <EmojiPicker onEmojiClick={handleEmojiClick} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 rounded-lg hover:bg-secondary-50"
                >
                  <Smile size={18} className="text-secondary-600" />
                </button>
                
                <button
                  type="submit"
                  disabled={!messageInput.trim()}
                  className="p-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-secondary-500">
            <div className="text-center">
              <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Messages;
