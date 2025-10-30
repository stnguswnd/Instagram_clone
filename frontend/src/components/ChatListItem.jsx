import { formatDate } from '../utils/formatDate';
import './ChatListItem.css';

function ChatListItem({ chatroom, onClick }) {
  return (
    <div className="chat-list-item" onClick={onClick}>
      <div className="chat-avatar">
        {chatroom.name?.charAt(0).toUpperCase()}
      </div>

      <div className="chat-info">
        <div className="chat-header">
          <span className="chat-name">{chatroom.name}</span>
          {chatroom.lastMessageTime && (
            <span className="chat-time">{formatDate(chatroom.lastMessageTime)}</span>
          )}
        </div>

        <div className="chat-preview">
          {chatroom.lastMessage || 'No messages yet'}
        </div>
      </div>
    </div>
  );
}

export default ChatListItem;
