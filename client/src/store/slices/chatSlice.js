import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  loading: false,
  error: null,
};

export const getConversations = createAsyncThunk(
  'chat/getConversations',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const { data } = await axios.get('/api/conversations', {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      return data.data.conversations;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get conversations');
    }
  }
);

export const getMessages = createAsyncThunk(
  'chat/getMessages',
  async ({ conversationId, page = 1 }, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const { data } = await axios.get(`/api/messages/conversation/${conversationId}?page=${page}&limit=50`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      return { messages: data.data.messages, conversationId, page };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to get messages');
    }
  }
);

export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async (conversationData, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const { data } = await axios.post('/api/conversations', conversationData, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      return data.data.conversation;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create conversation');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex(m => m._id === action.payload._id);
      if (index !== -1) {
        state.messages[index] = action.payload;
      }
    },
    deleteMessage: (state, action) => {
      state.messages = state.messages.filter(m => m._id !== action.payload.messageId);
    },
    addConversation: (state, action) => {
      state.conversations.push(action.payload);
    },
    updateConversation: (state, action) => {
      const index = state.conversations.findIndex(c => c._id === action.payload._id);
      if (index !== -1) {
        state.conversations[index] = { ...state.conversations[index], ...action.payload };
      }
    },
    clearMessages: (state) => {
      state.messages = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getConversations.pending, (state) => {
        state.loading = true;
      })
      .addCase(getConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload;
      })
      .addCase(getConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(getMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(getMessages.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.page === 1) {
          state.messages = action.payload.messages;
        } else {
          state.messages = [...action.payload.messages, ...state.messages];
        }
      })
      .addCase(getMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.conversations.unshift(action.payload);
      });
  },
});

export const {
  setCurrentConversation,
  addMessage,
  updateMessage,
  deleteMessage,
  addConversation,
  updateConversation,
  clearMessages,
} = chatSlice.actions;

export default chatSlice.reducer;
