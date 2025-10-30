import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPosts, addPost } from '../store/postsSlice';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import './FeedPage.css';

function FeedPage() {
  const [content, setContent] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const dispatch = useDispatch();
  const { posts, loading, error } = useSelector((state) => state.posts);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      return;
    }

    try {
      await dispatch(addPost({
        content,
        mediaUrl: mediaUrl.trim() || null,
      })).unwrap();

      setContent('');
      setMediaUrl('');
    } catch (err) {
      console.error('Failed to create post:', err);
    }
  };

  return (
    <div className="feed-page">
      <Navbar />

      <div className="feed-container">
        <div className="create-post-section">
          <div className="create-post-card">
            <h2>Create Post</h2>
            <form onSubmit={handleSubmit} className="create-post-form">
              <textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows="3"
                required
              />
              <input
                type="url"
                placeholder="Image URL (optional)"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
              />
              <button type="submit">Post</button>
            </form>
          </div>
        </div>

        <div className="posts-section">
          {loading && posts.length === 0 && (
            <div className="loading">Loading posts...</div>
          )}

          {error && (
            <div className="error-message">{error}</div>
          )}

          {posts.length === 0 && !loading && (
            <div className="no-posts">
              <p>No posts yet. Be the first to post!</p>
            </div>
          )}

          {posts.map((post) => (
            <PostCard key={post.id} post={post} currentUser={user} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default FeedPage;
