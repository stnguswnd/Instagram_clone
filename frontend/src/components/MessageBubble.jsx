import { formatDate } from '../utils/formatDate';
import './MessageBubble.css';

function MessageBubble({ message, isOwnMessage }) {
  return (
    <div className={`message-bubble ${isOwnMessage ? 'own-message' : 'other-message'}`}>
      <div className="message-content">
        {!isOwnMessage && message.senderName && (
          <div className="message-sender">{message.senderName}</div>
        )}
        <div className="message-text">{message.content}</div>
        <div className="message-time">{formatDate(message.timestamp || message.createdAt)}</div>
      </div>
    </div>
  );
}

export default MessageBubble;
