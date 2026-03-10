import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  connected: false,
  io: null,
  activeUsers: [],
  typingUsers: {},
};

const socketSlice = createSlice({
  name: 'socket',
  initialState,
  reducers: {
    setConnected: (state, action) => {
      state.connected = action.payload;
    },
    setIO: (state, action) => {
      state.io = action.payload;
    },
    setActiveUsers: (state, action) => {
      state.activeUsers = action.payload;
    },
    addActiveUser: (state, action) => {
      if (!state.activeUsers.includes(action.payload)) {
        state.activeUsers.push(action.payload);
      }
    },
    removeActiveUser: (state, action) => {
      state.activeUsers = state.activeUsers.filter(id => id !== action.payload);
    },
    setTypingUser: (state, action) => {
      const { conversationId, userId, user } = action.payload;
      if (!state.typingUsers[conversationId]) {
        state.typingUsers[conversationId] = {};
      }
      state.typingUsers[conversationId][userId] = user;
    },
    removeTypingUser: (state, action) => {
      const { conversationId, userId } = action.payload;
      if (state.typingUsers[conversationId]) {
        delete state.typingUsers[conversationId][userId];
      }
    },
    clearTypingUsers: (state, action) => {
      const { conversationId } = action.payload;
      if (state.typingUsers[conversationId]) {
        state.typingUsers[conversationId] = {};
      }
    },
  },
});

export const {
  setConnected,
  setIO,
  setActiveUsers,
  addActiveUser,
  removeActiveUser,
  setTypingUser,
  removeTypingUser,
  clearTypingUsers,
} = socketSlice.actions;

export default socketSlice.reducer;
