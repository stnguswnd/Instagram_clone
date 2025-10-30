import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toggleLike, createComment, removePost } from '../store/postsSlice';
import CommentList from './CommentList';
import { formatDate } from '../utils/formatDate';
import './PostCard.css';

function PostCard({ post, currentUser }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLike = async () => {
    try {
      await dispatch(toggleLike(post.id)).unwrap();
    } catch (err) {
      console.error('Failed to like post:', err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim()) {
      return;
    }

    try {
      await dispatch(createComment({ postId: post.id, content: commentText })).unwrap();
      setCommentText('');
    } catch (err) {
      console.error('Failed to add comment:', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await dispatch(removePost(post.id)).unwrap();
      } catch (err) {
        console.error('Failed to delete post:', err);
      }
    }
  };

  const isOwnPost = currentUser?.id === post.userId;

  return (
    <div className="post-card">
      <div className="post-header">
        <div
          className="post-user-info"
          onClick={() => navigate(`/profile/${post.userId}`)}
        >
          <div className="post-avatar">
            {post.userName?.charAt(0).toUpperCase()}
          </div>
          <span className="post-username">{post.userName}</span>
        </div>

        {isOwnPost && (
          <button className="post-more-btn" onClick={handleDelete}>
            <svg aria-label="더 보기" fill="currentColor" height="24" viewBox="0 0 24 24" width="24">
              <circle cx="12" cy="12" r="1.5"></circle>
              <circle cx="6" cy="12" r="1.5"></circle>
              <circle cx="18" cy="12" r="1.5"></circle>
            </svg>
          </button>
        )}
      </div>

      {post.mediaUrl && (
        <div className="post-media">
          <img src={post.mediaUrl} alt="Post content" />
        </div>
      )}

      <div className="post-actions">
        <div className="post-actions-left">
          <button
            className={`action-btn like-btn ${post.isLiked ? 'liked' : ''}`}
            onClick={handleLike}
            aria-label="좋아요"
          >
            {post.isLiked ? (
              <svg aria-label="좋아요 취소" fill="#ed4956" height="24" viewBox="0 0 48 48" width="24">
                <path d="M34.6 3.1c-4.5 0-7.9 1.8-10.6 5.6-2.7-3.7-6.1-5.5-10.6-5.5C6 3.1 0 9.6 0 17.6c0 7.3 5.4 12 10.6 16.5.6.5 1.3 1.1 1.9 1.7l2.3 2c4.4 3.9 6.6 5.9 7.6 6.5.5.3 1.1.5 1.6.5s1.1-.2 1.6-.5c1-.6 2.8-2.2 7.8-6.8l2-1.8c.7-.6 1.3-1.2 2-1.7C42.7 29.6 48 25 48 17.6c0-8-6-14.5-13.4-14.5z"></path>
              </svg>
            ) : (
              <svg aria-label="좋아요" fill="none" height="24" viewBox="0 0 24 24" width="24">
                <path d="M16.792 3.904A4.989 4.989 0 0 1 21.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 0 1 4.708-5.218 4.21 4.21 0 0 1 3.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 0 1 3.679-1.938m0-2a6.04 6.04 0 0 0-4.797 2.127 6.052 6.052 0 0 0-4.787-2.127A6.985 6.985 0 0 0 .5 9.122c0 3.61 2.55 5.827 5.015 7.97.283.246.569.494.853.747l1.027.918a44.998 44.998 0 0 0 3.518 3.018 2 2 0 0 0 2.174 0 45.263 45.263 0 0 0 3.626-3.115l.922-.824c.293-.26.59-.519.885-.774 2.334-2.025 4.98-4.32 4.98-7.94a6.985 6.985 0 0 0-6.708-7.218Z" stroke="currentColor" strokeWidth="2"></path>
              </svg>
            )}
          </button>

          <button
            className="action-btn comment-btn"
            onClick={() => setShowComments(!showComments)}
            aria-label="댓글 달기"
          >
            <svg aria-label="댓글 달기" fill="none" height="24" viewBox="0 0 24 24" width="24">
              <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </button>
        </div>
      </div>

      <div className="post-likes">
        <span className="likes-count">좋아요 {post.likesCount || 0}개</span>
      </div>

      <div className="post-content">
        <span className="post-username-inline">{post.userName}</span> {post.content}
      </div>

      {(post.commentsCount > 0 || showComments) && (
        <button 
          className="view-comments-btn" 
          onClick={() => setShowComments(!showComments)}
        >
          {showComments ? '댓글 숨기기' : `댓글 ${post.commentsCount || 0}개 모두 보기`}
        </button>
      )}

      <div className="post-time">{formatDate(post.createdAt)}</div>

      {showComments && (
        <div className="post-comments-section">
          <CommentList comments={post.comments || []} postId={post.id} />
        </div>
      )}

      <div className="post-comment-form-wrapper">
        <form onSubmit={handleComment} className="comment-form">
          <input
            type="text"
            placeholder="댓글 달기..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          {commentText.trim() && (
            <button type="submit">게시</button>
          )}
        </form>
      </div>
    </div>
  );
}

export default PostCard;
