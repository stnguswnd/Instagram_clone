import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../store/authSlice';
import websocketService from '../services/websocketService';
import { clearAuthHeaders } from '../services/api';
import './Navbar.css';

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    console.log('🚪 Logout initiated...');

    // 1. Disconnect WebSocket
    websocketService.disconnect();

    // 2. Clear axios auth headers
    clearAuthHeaders();

    // 3. Clear Redux state and localStorage
    dispatch(logout());

    // 4. Navigate to login page
    navigate('/');

    console.log('✅ Logout complete');
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate('/feed')}>
          <h1>Instagram</h1>
        </div>

        <div className="navbar-links">
          <button
            className={`nav-link ${isActive('/feed') ? 'active' : ''}`}
            onClick={() => navigate('/feed')}
            title="홈"
          >
            <svg aria-label="홈" fill={isActive('/feed') ? 'currentColor' : 'none'} height="24" viewBox="0 0 24 24" width="24">
              <path d="M22 23h-6.001a1 1 0 0 1-1-1v-5.455a2.997 2.997 0 1 0-5.993 0V22a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V11.543a1.002 1.002 0 0 1 .31-.724l10-9.543a1.001 1.001 0 0 1 1.38 0l10 9.543a1.002 1.002 0 0 1 .31.724V22a1 1 0 0 1-1 1Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </button>

          <button
            className={`nav-link ${isActive('/chat') ? 'active' : ''}`}
            onClick={() => navigate('/chat')}
            title="메시지"
          >
            <svg aria-label="메시지" fill={isActive('/chat') ? 'currentColor' : 'none'} height="24" viewBox="0 0 24 24" width="24">
              <path d="M12.003 2.001a9.705 9.705 0 1 1 0 19.4 10.876 10.876 0 0 1-2.895-.384.798.798 0 0 0-.533.04l-1.984.876a.801.801 0 0 1-1.123-.708l-.054-1.78a.806.806 0 0 0-.27-.569 9.49 9.49 0 0 1-3.14-7.175 9.65 9.65 0 0 1 10-9.7Z" stroke="currentColor" strokeMiterlimit="10" strokeWidth="1.739"></path>
              <path d="M17.79 10.132a.659.659 0 0 0-.962-.873l-2.556 2.05a.63.63 0 0 1-.758.002L11.06 9.47a1.576 1.576 0 0 0-2.277.42l-2.567 3.98a.659.659 0 0 0 .961.875l2.556-2.049a.63.63 0 0 1 .759-.002l2.452 1.84a1.576 1.576 0 0 0 2.278-.42Z" fill={isActive('/chat') ? 'currentColor' : 'none'} stroke="currentColor" strokeLinejoin="round" strokeWidth="1.739"></path>
            </svg>
          </button>

          <button
            className={`nav-link ${isActive('/search') ? 'active' : ''}`}
            onClick={() => navigate('/search')}
            title="검색"
          >
            <svg aria-label="검색" fill="none" height="24" viewBox="0 0 24 24" width="24">
              <path d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
              <line stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="16.511" x2="22" y1="16.511" y2="22"></line>
            </svg>
          </button>

          <button
            className={`nav-link ${isActive(`/profile/${user?.id}`) ? 'active' : ''}`}
            onClick={() => navigate(`/profile/${user?.id}`)}
            title="프로필"
          >
            <div className={`nav-avatar ${isActive(`/profile/${user?.id}`) ? 'active' : ''}`}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          </button>

          <button className="nav-link logout-btn" onClick={handleLogout} title="로그아웃">
            <svg aria-label="로그아웃" fill="none" height="24" viewBox="0 0 24 24" width="24">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
