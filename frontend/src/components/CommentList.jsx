import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createComment, removeComment } from '../store/postsSlice';
import { formatDate } from '../utils/formatDate';
import './CommentList.css';

function CommentItem({ comment, postId, level = 0 }) {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const dispatch = useDispatch();
  const { user: currentUser } = useSelector((state) => state.auth);

  const isOwnComment = currentUser?.id === comment.user?.userId || currentUser?.userId === comment.user?.userId;

  const handleReply = async (e) => {
    e.preventDefault();

    if (!replyText.trim()) {
      return;
    }

    try {
      await dispatch(createComment({
        postId,
        content: replyText,
        parentCommentId: comment.id
      })).unwrap();
      setReplyText('');
      setShowReplyForm(false);
    } catch (err) {
      console.error('Failed to add reply:', err);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('이 댓글을 삭제하시겠습니까? (대댓글도 함께 삭제됩니다)')) {
      try {
        await dispatch(removeComment({
          postId,
          commentId: comment.id
        })).unwrap();
      } catch (err) {
        console.error('Failed to delete comment:', err);
        alert('댓글 삭제에 실패했습니다.');
      }
    }
  };

  return (
    <div className={`comment-item ${level > 0 ? 'reply-item' : ''}`} style={{ marginLeft: `${level * 30}px` }}>
      <div className="comment-avatar">
        {comment.userName?.charAt(0).toUpperCase()}
      </div>
      <div className="comment-content">
        <div className="comment-header">
          <span className="comment-username">{comment.userName}</span>
          <span className="comment-time">{formatDate(comment.createdAt)}</span>
          {isOwnComment && (
            <button 
              className="delete-comment-btn"
              onClick={handleDelete}
              aria-label="댓글 삭제"
            >
              삭제
            </button>
          )}
        </div>
        <p className="comment-text">{comment.content}</p>
        <button 
          className="reply-btn"
          onClick={() => setShowReplyForm(!showReplyForm)}
        >
          답글 달기
        </button>

        {showReplyForm && (
          <form onSubmit={handleReply} className="reply-form">
            <input
              type="text"
              placeholder="답글 입력..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              autoFocus
            />
            <div className="reply-form-actions">
              <button type="submit" disabled={!replyText.trim()}>게시</button>
              <button type="button" onClick={() => setShowReplyForm(false)}>취소</button>
            </div>
          </form>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="replies-list">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                level={level + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CommentList({ comments, postId }) {
  if (!comments || comments.length === 0) {
    return <div className="no-comments">댓글이 없습니다</div>;
  }

  // 최상위 댓글만 표시 (parentCommentId가 null인 것들)
  const topLevelComments = comments.filter(comment => !comment.parentCommentId);

  return (
    <div className="comment-list">
      {topLevelComments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          postId={postId}
          level={0}
        />
      ))}
    </div>
  );
}

export default CommentList;
