import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchChatrooms, addChatroom } from '../store/chatSlice';
import Navbar from '../components/Navbar';
import ChatListItem from '../components/ChatListItem';
import api from '../services/api';
import './ChatListPage.css';

function ChatListPage() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [chatroomName, setChatroomName] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { chatrooms, loading, error } = useSelector((state) => state.chat);
  const currentUser = useSelector((state) => state.auth.user);

  useEffect(() => {
    // Only fetch chatrooms if user is authenticated
    if (currentUser) {
      dispatch(fetchChatrooms());
    }
  }, [dispatch, currentUser]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/api/users');
        // 현재 사용자 제외
        const filteredUsers = response.data.filter(
          (user) => user.userId !== currentUser?.userId && user.id !== currentUser?.id
        );
        setAllUsers(filteredUsers);
      } catch (err) {
        console.error('Failed to fetch users:', err);
      }
    };

    if (showCreateModal) {
      fetchUsers();
    }
  }, [showCreateModal, currentUser]);

  const handleCreateChatroom = async (e) => {
    e.preventDefault();

    if (selectedUserIds.length === 0) {
      alert('최소 1명의 사용자를 선택해주세요.');
      return;
    }

    try {
      // 채팅방 이름이 비어있으면 참가자 이름으로 자동 생성
      let finalName = chatroomName.trim();
      if (!finalName) {
        const selectedUsers = allUsers.filter(u => selectedUserIds.includes(u.userId || u.id));
        finalName = selectedUsers.map(u => u.name).join(', ');
      }

      await dispatch(addChatroom({
        name: finalName,
        participantIds: selectedUserIds,
      })).unwrap();

      setChatroomName('');
      setSelectedUserIds([]);
      setSearchQuery('');
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create chatroom:', err);
      alert('채팅방 생성에 실패했습니다.');
    }
  };

  const toggleUserSelection = (userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const filteredUsers = allUsers.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedChatrooms = [...chatrooms].sort((a, b) => {
    const timeA = a.lastMessageTime ? new Date(a.lastMessageTime) : new Date(0);
    const timeB = b.lastMessageTime ? new Date(b.lastMessageTime) : new Date(0);
    return timeB - timeA;
  });

  return (
    <div className="chat-list-page">
      <Navbar />

      <div className="chat-list-container">
        <div className="chat-list-header">
          <h1>Messages</h1>
          <button onClick={() => setShowCreateModal(true)} className="new-chat-btn">
            + New Chat
          </button>
        </div>

        {showCreateModal && (
          <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>새 채팅 시작</h2>
              <form onSubmit={handleCreateChatroom}>
                <input
                  type="text"
                  placeholder="채팅방 이름 (선택사항)"
                  value={chatroomName}
                  onChange={(e) => setChatroomName(e.target.value)}
                  className="chatroom-name-input"
                />
                
                <div className="user-search-section">
                  <input
                    type="text"
                    placeholder="사용자 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="user-search-input"
                  />
                  
                  <div className="selected-users-count">
                    {selectedUserIds.length > 0 && (
                      <span>{selectedUserIds.length}명 선택됨</span>
                    )}
                  </div>
                  
                  <div className="user-list">
                    {filteredUsers.length === 0 ? (
                      <div className="no-users">사용자를 찾을 수 없습니다.</div>
                    ) : (
                      filteredUsers.map((user) => {
                        const userId = user.userId || user.id;
                        const isSelected = selectedUserIds.includes(userId);
                        return (
                          <div
                            key={userId}
                            className={`user-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => toggleUserSelection(userId)}
                          >
                            <div className="user-avatar">
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="user-info">
                              <div className="user-name">{user.name}</div>
                              <div className="user-email">{user.email}</div>
                            </div>
                            {isSelected && <div className="checkmark">✓</div>}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="modal-buttons">
                  <button type="button" onClick={() => {
                    setShowCreateModal(false);
                    setChatroomName('');
                    setSelectedUserIds([]);
                    setSearchQuery('');
                  }}>
                    취소
                  </button>
                  <button type="submit" disabled={selectedUserIds.length === 0}>
                    채팅 시작
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading && chatrooms.length === 0 && (
          <div className="loading">Loading chats...</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        {chatrooms.length === 0 && !loading && (
          <div className="no-chats">
            <p>No conversations yet. Start a new chat!</p>
          </div>
        )}

        <div className="chat-list">
          {sortedChatrooms.map((chatroom) => (
            <ChatListItem
              key={chatroom.id}
              chatroom={chatroom}
              onClick={() => navigate(`/chat/${chatroom.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ChatListPage;
