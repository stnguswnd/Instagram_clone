import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../store/authSlice';
import Navbar from '../components/Navbar';
import api from '../services/api';
import './EditProfilePage.css';

function EditProfilePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    profileImage: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        profileImage: user.profileImage || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await api.put(`/api/users/${user.id || user.userId}`, formData);
      
      // Redux 상태 업데이트
      dispatch(updateUser(response.data));
      
      setSuccess(true);
      
      // 2초 후 프로필 페이지로 이동
      setTimeout(() => {
        navigate(`/profile/${user.id || user.userId}`);
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || '프로필 업데이트에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(`/profile/${user.id || user.userId}`);
  };

  return (
    <div className="edit-profile-page">
      <Navbar />

      <div className="edit-profile-container">
        <div className="edit-profile-card">
          <h1>프로필 편집</h1>

          <form onSubmit={handleSubmit}>
            <div className="profile-photo-section">
              <div className="profile-photo">
                {formData.profileImage ? (
                  <img src={formData.profileImage} alt={formData.name} />
                ) : (
                  <div className="profile-photo-placeholder">
                    {formData.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="profile-photo-info">
                <h2>{formData.name}</h2>
                <button 
                  type="button" 
                  className="change-photo-btn"
                  onClick={() => {
                    const url = prompt('프로필 사진 URL을 입력하세요:');
                    if (url) {
                      setFormData(prev => ({ ...prev, profileImage: url }));
                    }
                  }}
                >
                  프로필 사진 바꾸기
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="name">이름</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="이름"
                required
              />
              <p className="form-help">
                사람들이 이름, 별명 또는 비즈니스 이름 등 회원님의 알려진 이름을 사용하여 회원님의 계정을 찾을 수 있도록 도와주세요.
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="email">이메일</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="이메일"
                required
                disabled
              />
              <p className="form-help">
                이메일은 변경할 수 없습니다.
              </p>
            </div>

            <div className="form-group">
              <label htmlFor="phoneNumber">전화번호</label>
              <input
                type="tel"
                id="phoneNumber"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                placeholder="전화번호"
              />
            </div>

            <div className="form-group">
              <label htmlFor="profileImage">프로필 이미지 URL</label>
              <input
                type="url"
                id="profileImage"
                name="profileImage"
                value={formData.profileImage}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
              <p className="form-help">
                프로필 사진의 URL을 입력하세요.
              </p>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                프로필이 성공적으로 업데이트되었습니다!
              </div>
            )}

            <div className="form-actions">
              <button 
                type="submit" 
                className="submit-btn"
                disabled={loading}
              >
                {loading ? '저장 중...' : '제출'}
              </button>
              <button 
                type="button" 
                className="cancel-btn"
                onClick={handleCancel}
                disabled={loading}
              >
                취소
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default EditProfilePage;

