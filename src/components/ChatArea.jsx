import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import FileUpload from './FileUpload';
import ChatMessages from './ChatMessages';
import DatasetIndicator from './DatasetIndicator';
import './ChatArea.css';

const ChatArea = ({ uploadedData, onFileUpload, onSendMessage, messages = [], onRemoveDataset }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (inputValue.trim() && uploadedData.length > 0) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-area">
      <div className="chat-content">
        {uploadedData.length === 0 ? (
          <div className="welcome-section">
            <h1 className="welcome-title">Welcome back, Summer</h1>
            <FileUpload onFileUpload={onFileUpload} uploadedFiles={[]} />
          </div>
        ) : (
          <>
            {messages.length === 0 && (
              <div className="welcome-message">
                <h1 className="welcome-title">Welcome back, Summer</h1>
                <FileUpload onFileUpload={onFileUpload} uploadedFiles={[]} />
              </div>
            )}
            <ChatMessages messages={messages} />
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {uploadedData.length > 0 && (
        <DatasetIndicator 
          datasets={uploadedData} 
          onRemoveDataset={onRemoveDataset}
        />
      )}

      <div className="chat-input-container">
        <input
          type="text"
          className="chat-input"
          placeholder="Ask a question about your data"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={uploadedData.length === 0}
        />
        <button
          className="send-button"
          onClick={handleSend}
          disabled={!inputValue.trim() || uploadedData.length === 0}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatArea;

