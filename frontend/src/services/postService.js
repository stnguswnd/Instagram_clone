import api from './api';

export const getPosts = async () => {
  const response = await api.get('/api/posts');
  return response.data;
};

export const createPost = async (postData) => {
  const response = await api.post('/api/posts', postData);
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await api.delete(`/api/posts/${postId}`);
  return response.data;
};

export const likePost = async (postId) => {
  const response = await api.post(`/api/posts/${postId}/like`);
  return response.data;
};

export const addComment = async (postId, content, parentCommentId = null) => {
  const response = await api.post(`/api/posts/${postId}/comments`, { 
    content,
    parentCommentId 
  });
  return response.data;
};

export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/api/posts/${postId}/comments/${commentId}`);
  return response.data;
};
