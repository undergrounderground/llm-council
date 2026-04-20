import './Sidebar.css';

const STAR_ICON = 'https://www.figma.com/api/mcp/asset/8f197026-554d-496e-8f97-884d35f6cf8a';

export default function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onGoHome,
}) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        {/* Logo — clicks back to homepage */}
        <button className="sidebar-logo" onClick={onGoHome} title="Back to home">
          <img
            className="sidebar-star"
            src={STAR_ICON}
            alt=""
            aria-hidden="true"
          />
          <span>LLM COUNCIL</span>
        </button>

        <button className="new-conversation-btn" onClick={onNewConversation}>
          + New Chat
        </button>
      </div>

      <div className="conversation-list">
        {conversations.length === 0 ? (
          <div className="no-conversations">No conversations yet</div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              className={`conversation-item ${conv.id === currentConversationId ? 'active' : ''}`}
              onClick={() => onSelectConversation(conv.id)}
            >
              <div className="conversation-title">
                {conv.title || 'New Conversation'}
              </div>
              <div className="conversation-meta">
                {conv.message_count} messages
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
