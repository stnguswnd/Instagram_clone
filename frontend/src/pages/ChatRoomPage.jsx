import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchMessages, setActiveRoom } from '../store/chatSlice';
import websocketService from '../services/websocketService';
import Navbar from '../components/Navbar';
import MessageBubble from '../components/MessageBubble';
import './ChatRoomPage.css';

function ChatRoomPage() {
  const [messageContent, setMessageContent] = useState('');
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const { messages, chatrooms, loading } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  const chatroomId = parseInt(id);

  const chatroom = chatrooms.find(c => c.id === chatroomId);
  const chatroomMessages = messages[chatroomId] || [];

  useEffect(() => {
    // Only proceed if user is authenticated
    if (!user) {
      return;
    }

    dispatch(setActiveRoom(chatroomId));
    dispatch(fetchMessages(chatroomId));

    // Connect to WebSocket and subscribe to this chatroom
    const connectWebSocket = async () => {
      if (!websocketService.isConnected()) {
        try {
          await websocketService.connect();
        } catch (err) {
          console.error('Failed to connect to WebSocket:', err);
        }
      }
      websocketService.subscribeToChatroom(chatroomId);
    };

    connectWebSocket();

    return () => {
      // Unsubscribe when leaving the chatroom
      websocketService.unsubscribeFromChatroom(chatroomId);
      dispatch(setActiveRoom(null));
    };
  }, [chatroomId, dispatch, user]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatroomMessages]);

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!messageContent.trim()) {
      return;
    }

    websocketService.sendMessage(chatroomId, messageContent);
    setMessageContent('');
  };

  return (
    <div className="chatroom-page">
      <Navbar />

      <div className="chatroom-container">
        <div className="chatroom-header">
          <button onClick={() => navigate('/chat')} className="back-btn">
            &larr;
          </button>
          <h2>{chatroom?.name || 'Chat'}</h2>
        </div>

        <div className="messages-container">
          {loading && chatroomMessages.length === 0 && (
            <div className="loading">Loading messages...</div>
          )}

          {chatroomMessages.length === 0 && !loading && (
            <div className="no-messages">
              <p>No messages yet. Start the conversation!</p>
            </div>
          )}

          {chatroomMessages.map((message, index) => {
            const currentUserId = user?.id || user?.userId;
            return (
              <MessageBubble
                key={message.id || index}
                message={message}
                isOwnMessage={message.senderId === currentUserId}
              />
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSendMessage} className="message-input-form">
          <input
            type="text"
            placeholder="Type a message..."
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
          />
          <button type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}

export default ChatRoomPage;
