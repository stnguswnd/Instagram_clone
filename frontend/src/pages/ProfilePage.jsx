import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import api from '../services/api';
import './ProfilePage.css';

function ProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const { user: currentUser } = useSelector((state) => state.auth);

  const isOwnProfile = currentUser?.id === parseInt(id) || currentUser?.userId === parseInt(id);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/api/users/${id}`);
        setProfile(response.data);

        // Fetch user's posts
        const postsResponse = await api.get(`/api/users/${id}/posts`);
        setUserPosts(postsResponse.data);

        // Fetch follow status if not own profile
        if (!isOwnProfile) {
          const followStatusResponse = await api.get(`/api/users/${id}/follow-status`);
          setIsFollowing(followStatusResponse.data.isFollowing);
          setFollowersCount(followStatusResponse.data.followersCount);
          setFollowingCount(followStatusResponse.data.followingCount);
        } else {
          // For own profile, just get counts
          const followStatusResponse = await api.get(`/api/users/${id}/follow-status`);
          setFollowersCount(followStatusResponse.data.followersCount);
          setFollowingCount(followStatusResponse.data.followingCount);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [id, isOwnProfile]);

  if (loading) {
    return (
      <div className="profile-page">
        <Navbar />
        <div className="profile-container">
          <div className="loading">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page">
        <Navbar />
        <div className="profile-container">
          <div className="error-message">{error}</div>
        </div>
      </div>
    );
  }

  const handleFollowToggle = async () => {
    try {
      setFollowLoading(true);
      const response = await api.post(`/api/users/${id}/follow`);
      setIsFollowing(response.data.followed);
      setFollowersCount(response.data.followersCount);
      setFollowingCount(response.data.followingCount);
    } catch (err) {
      console.error('Failed to toggle follow:', err);
      alert(err.response?.data?.error || 'Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <Navbar />

      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            <div className="avatar-circle">
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt={profile.name} />
              ) : (
                <span className="avatar-initial">{profile?.name?.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </div>

          <div className="profile-info">
            <div className="profile-name-section">
              <h1 className="profile-username">{profile?.name}</h1>
              {isOwnProfile ? (
                <button 
                  className="edit-profile-btn"
                  onClick={() => navigate(`/profile/${id}/edit`)}
                >
                  프로필 편집
                </button>
              ) : (
                <button 
                  className={`follow-btn ${isFollowing ? 'following' : ''}`}
                  onClick={handleFollowToggle}
                  disabled={followLoading}
                >
                  {followLoading ? '...' : isFollowing ? '팔로잉' : '팔로우'}
                </button>
              )}
            </div>

            <div className="profile-stats">
              <div className="stat">
                <span className="stat-label">게시물 <strong>{userPosts.length}</strong></span>
              </div>
              <div className="stat">
                <span className="stat-label">팔로워 <strong>{followersCount}</strong></span>
              </div>
              <div className="stat">
                <span className="stat-label">팔로우 <strong>{followingCount}</strong></span>
              </div>
            </div>

            <div className="profile-bio">
              <p className="profile-fullname">{profile?.name}</p>
            </div>
          </div>
        </div>

        <div className="profile-tabs">
          <div className="tab active">
            <svg aria-label="게시물" fill="currentColor" height="12" viewBox="0 0 24 24" width="12">
              <rect fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" width="18" x="3" y="3"></rect>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="9.015" x2="9.015" y1="3" y2="21"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="14.985" x2="14.985" y1="3" y2="21"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="9.015" y2="9.015"></line>
              <line fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="21" x2="3" y1="14.985" y2="14.985"></line>
            </svg>
            <span>게시물</span>
          </div>
          <div className="tab">
            <svg aria-label="저장됨" fill="currentColor" height="12" viewBox="0 0 24 24" width="12">
              <polygon fill="none" points="20 21 12 13.44 4 21 4 3 20 3 20 21" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></polygon>
            </svg>
            <span>보관된 스토리 보기</span>
          </div>
          <div className="tab">
            <svg aria-label="태그됨" fill="currentColor" height="12" viewBox="0 0 24 24" width="12">
              <path d="M10.201 3.797 12 1.997l1.799 1.8a1.59 1.59 0 0 0 1.124.465h5.259A1.818 1.818 0 0 1 22 6.08v14.104a1.818 1.818 0 0 1-1.818 1.818H3.818A1.818 1.818 0 0 1 2 20.184V6.08a1.818 1.818 0 0 1 1.818-1.818h5.26a1.59 1.59 0 0 0 1.123-.465Z" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              <path d="M18.598 22.002V21.4a3.949 3.949 0 0 0-3.948-3.949H9.495A3.949 3.949 0 0 0 5.546 21.4v.603" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              <circle cx="12.072" cy="11.075" fill="none" r="3.556" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></circle>
            </svg>
            <span>태그됨</span>
          </div>
        </div>

        <div className="profile-posts">
          {userPosts.length === 0 ? (
            <div className="no-posts">
              <div className="no-posts-icon">
                <svg aria-label="카메라" color="rgb(38, 38, 38)" fill="rgb(38, 38, 38)" height="62" role="img" viewBox="0 0 96 96" width="62">
                  <circle cx="48" cy="48" fill="none" r="47" stroke="currentColor" strokeMiterlimit="10" strokeWidth="2"></circle>
                  <ellipse cx="48.002" cy="49.524" fill="none" rx="10.444" ry="10.476" stroke="currentColor" strokeLinejoin="round" strokeWidth="2.095"></ellipse>
                  <path d="M63.994 69A8.02 8.02 0 0 0 72 60.968V39.456a8.023 8.023 0 0 0-8.01-8.035h-1.749a4.953 4.953 0 0 1-4.591-3.242C56.61 25.696 54.859 25 52.469 25h-8.983c-2.39 0-4.141.695-5.181 3.178a4.954 4.954 0 0 1-4.592 3.242H32.01a8.024 8.024 0 0 0-8.012 8.035v21.512A8.02 8.02 0 0 0 32.007 69Z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></path>
                </svg>
              </div>
              <h2>사진 공유</h2>
              <p>사진을 공유하면 회원님의 프로필에 표시됩니다.</p>
            </div>
          ) : (
            <div className="posts-grid">
              {userPosts.map((post) => (
                <PostCard key={post.id} post={post} currentUser={currentUser} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
