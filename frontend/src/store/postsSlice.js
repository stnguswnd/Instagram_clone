import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getPosts, createPost, deletePost, likePost, addComment, deleteComment } from '../services/postService';
import { logout } from './authSlice';

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getPosts();
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
    }
  }
);

export const addPost = createAsyncThunk(
  'posts/addPost',
  async (postData, { rejectWithValue }) => {
    try {
      const response = await createPost(postData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create post');
    }
  }
);

export const removePost = createAsyncThunk(
  'posts/removePost',
  async (postId, { rejectWithValue }) => {
    try {
      await deletePost(postId);
      return postId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete post');
    }
  }
);

export const toggleLike = createAsyncThunk(
  'posts/toggleLike',
  async (postId, { rejectWithValue }) => {
    try {
      const response = await likePost(postId);
      return { postId, ...response };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to like post');
    }
  }
);

export const createComment = createAsyncThunk(
  'posts/createComment',
  async ({ postId, content, parentCommentId = null }, { rejectWithValue }) => {
    try {
      const response = await addComment(postId, content, parentCommentId);
      return { postId, comment: response };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add comment');
    }
  }
);

export const removeComment = createAsyncThunk(
  'posts/removeComment',
  async ({ postId, commentId }, { rejectWithValue }) => {
    try {
      await deleteComment(postId, commentId);
      return { postId, commentId };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete comment');
    }
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    posts: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearPostsError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add post
      .addCase(addPost.fulfilled, (state, action) => {
        state.posts.unshift(action.payload);
      })
      .addCase(addPost.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Remove post
      .addCase(removePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter(post => post.id !== action.payload);
      })
      .addCase(removePost.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Toggle like
      .addCase(toggleLike.fulfilled, (state, action) => {
        const post = state.posts.find(p => p.id === action.payload.postId);
        if (post) {
          post.likesCount = action.payload.likesCount;
          post.isLiked = action.payload.isLiked;
        }
      })
      .addCase(toggleLike.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Create comment
      .addCase(createComment.fulfilled, (state, action) => {
        const post = state.posts.find(p => p.id === action.payload.postId);
        if (post) {
          if (!post.comments) {
            post.comments = [];
          }
          
          const newComment = action.payload.comment;
          
          // 대댓글인 경우
          if (newComment.parentCommentId) {
            // 재귀적으로 부모 댓글을 찾아서 replies에 추가
            const addReplyToComment = (comments) => {
              for (let comment of comments) {
                if (comment.id === newComment.parentCommentId) {
                  if (!comment.replies) {
                    comment.replies = [];
                  }
                  comment.replies.push(newComment);
                  return true;
                }
                if (comment.replies && comment.replies.length > 0) {
                  if (addReplyToComment(comment.replies)) {
                    return true;
                  }
                }
              }
              return false;
            };
            addReplyToComment(post.comments);
          } else {
            // 최상위 댓글인 경우
            post.comments.push(newComment);
          }
          
          post.commentsCount = (post.commentsCount || 0) + 1;
        }
      })
      .addCase(createComment.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Remove comment
      .addCase(removeComment.fulfilled, (state, action) => {
        const post = state.posts.find(p => p.id === action.payload.postId);
        if (post && post.comments) {
          // 재귀적으로 댓글 삭제 (대댓글도 함께 삭제)
          const removeCommentRecursively = (comments, commentId) => {
            for (let i = 0; i < comments.length; i++) {
              if (comments[i].id === commentId) {
                // 대댓글 개수 계산
                const countReplies = (comment) => {
                  let count = 1; // 자기 자신
                  if (comment.replies && comment.replies.length > 0) {
                    comment.replies.forEach(reply => {
                      count += countReplies(reply);
                    });
                  }
                  return count;
                };
                const deletedCount = countReplies(comments[i]);
                comments.splice(i, 1);
                return deletedCount;
              }
              if (comments[i].replies && comments[i].replies.length > 0) {
                const deletedCount = removeCommentRecursively(comments[i].replies, commentId);
                if (deletedCount > 0) {
                  return deletedCount;
                }
              }
            }
            return 0;
          };
          
          const deletedCount = removeCommentRecursively(post.comments, action.payload.commentId);
          post.commentsCount = Math.max(0, (post.commentsCount || 0) - deletedCount);
        }
      })
      .addCase(removeComment.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Clear posts state on logout
      .addCase(logout, (state) => {
        console.log('🧹 Clearing posts state on logout...');
        state.posts = [];
        state.loading = false;
        state.error = null;
      });
  },
});

export const { clearPostsError } = postsSlice.actions;
export default postsSlice.reducer;
