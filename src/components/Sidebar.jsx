import { 
  Plus, 
  Search, 
  Database, 
  BarChart3,
  MessageSquare
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ onNewChat, recentChats = [], onNavigate, currentPath = '/' }) => {
  const handleDatasetsClick = () => {
    onNavigate('/datasets');
  };

  const handleChatClick = () => {
    onNavigate('/');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo-section">
          <div className="logo-icon">?</div>
          <span className="company-name">POC</span>
        </div>
      </div>

      <div className="sidebar-nav">
        <button 
          className={`nav-item ${currentPath === '/' ? 'active' : ''}`}
          onClick={handleChatClick}
        >
          <MessageSquare size={18} />
          <span>Chat</span>
        </button>
        <button className="nav-item" onClick={onNewChat}>
          <Plus size={18} />
          <span>New chat</span>
        </button>
        <button className="nav-item">
          <Search size={18} />
          <span>Search chats</span>
        </button>
        <button 
          className={`nav-item ${currentPath === '/datasets' ? 'active' : ''}`}
          onClick={handleDatasetsClick}
        >
          <Database size={18} />
          <span>Datasets</span>
        </button>
        <button className="nav-item">
          <BarChart3 size={18} />
          <span>Library</span>
        </button>
      </div>

      <div className="sidebar-divider"></div>

      <div className="recent-section">
        <div className="recent-header">Recent Chat History</div>
        <div className="recent-chats">
          {recentChats.map((chat, index) => (
            <div key={index} className="recent-chat-item">
              {chat}
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">SZ</div>
          <div className="user-info">
            <div className="user-name">Summer Zhou</div>
            <div className="user-plan">Pro Plan</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

