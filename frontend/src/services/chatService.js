import api from './api';

export const getChatrooms = async () => {
  const response = await api.get('/api/chatrooms');
  return response.data;
};

export const createChatroom = async (chatroomData) => {
  const response = await api.post('/api/chatrooms', chatroomData);
  return response.data;
};

export const getMessages = async (chatroomId) => {
  const response = await api.get(`/api/chatrooms/${chatroomId}/messages`);
  return response.data;
};

export const searchMessages = async (query) => {
  const response = await api.get('/api/messages/search', {
    params: { q: query }
  });
  return response.data;
};
