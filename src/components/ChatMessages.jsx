import './ChatMessages.css';

const ChatMessages = ({ messages = [] }) => {
  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="chat-messages">
      {messages.map((message, index) => (
        <div
          key={index}
          className={`message ${message.role === 'user' ? 'user-message' : 'assistant-message'}`}
        >
          <div className="message-content">
            {message.content}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatMessages;

