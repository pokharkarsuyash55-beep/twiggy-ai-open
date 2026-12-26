import MessageBubble from "./MessageBubble";

function ChatWindow({ messages }) {
  return (
    <div className="chat-window">
      <div className="chat-header">
        <div>
          <h2>Twiggy Genie</h2>
          <p>Your AI food ordering assistant</p>
        </div>
        <span className="online-status">● Online</span>
      </div>

      <div className="chat-messages">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
          />
        ))}
      </div>
    </div>
  );
}

export default ChatWindow;
