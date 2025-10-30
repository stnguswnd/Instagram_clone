import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getChatrooms, createChatroom, getMessages } from '../services/chatService';
import { logout } from './authSlice';

export const fetchChatrooms = createAsyncThunk(
  'chat/fetchChatrooms',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getChatrooms();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch chatrooms');
    }
  }
);

export const addChatroom = createAsyncThunk(
  'chat/addChatroom',
  async (chatroomData, { rejectWithValue }) => {
    try {
      const response = await createChatroom(chatroomData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create chatroom');
    }
  }
);

export const fetchMessages = createAsyncThunk(
  'chat/fetchMessages',
  async (chatroomId, { rejectWithValue }) => {
    try {
      const response = await getMessages(chatroomId);
      return { chatroomId, messages: response };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch messages');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    chatrooms: [],
    messages: {}, // { chatroomId: [messages] }
    activeRoom: null,
    loading: false,
    error: null,
  },
  reducers: {
    setActiveRoom: (state, action) => {
      state.activeRoom = action.payload;
    },
    addMessage: (state, action) => {
      const { chatroomId, message } = action.payload;
      if (!state.messages[chatroomId]) {
        state.messages[chatroomId] = [];
      }
      
      // 중복 메시지 방지: 같은 ID가 있으면 업데이트, 없으면 추가
      const existingIndex = state.messages[chatroomId].findIndex(
        m => m.id === message.id || m.messageId === message.messageId
      );
      
      if (existingIndex >= 0) {
        // 기존 메시지 업데이트 (낙관적 업데이트를 서버 메시지로 교체)
        state.messages[chatroomId][existingIndex] = message;
      } else {
        // 새 메시지 추가
        state.messages[chatroomId].push(message);
      }

      // Update last message in chatroom
      const chatroom = state.chatrooms.find(c => c.id === chatroomId);
      if (chatroom) {
        chatroom.lastMessage = message.content;
        chatroom.lastMessageTime = message.timestamp || message.sentAt;
      }
    },
    updateChatroomLastMessage: (state, action) => {
      const { chatroomId, message, timestamp } = action.payload;
      const chatroom = state.chatrooms.find(c => c.id === chatroomId);
      if (chatroom) {
        chatroom.lastMessage = message;
        chatroom.lastMessageTime = timestamp;
      }
    },
    clearChatError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch chatrooms
      .addCase(fetchChatrooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChatrooms.fulfilled, (state, action) => {
        state.loading = false;
        state.chatrooms = action.payload;
      })
      .addCase(fetchChatrooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add chatroom
      .addCase(addChatroom.fulfilled, (state, action) => {
        state.chatrooms.unshift(action.payload);
      })
      .addCase(addChatroom.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Fetch messages
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages[action.payload.chatroomId] = action.payload.messages;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Clear chat state on logout
      .addCase(logout, (state) => {
        console.log('🧹 Clearing chat state on logout...');
        state.chatrooms = [];
        state.messages = {};
        state.activeRoom = null;
        state.loading = false;
        state.error = null;
      });
  },
});

export const { setActiveRoom, addMessage, updateChatroomLastMessage, clearChatError } = chatSlice.actions;
export default chatSlice.reducer;
