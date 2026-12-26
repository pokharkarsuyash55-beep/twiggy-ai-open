function MessageBubble({ message }) {
  return (
    <div className={`message-row ${message.role}`}>
      <div className="message-avatar">
        {message.role === "assistant" ? "🤖" : "👤"}
      </div>

      <div className="message-content">
        <span className="message-sender">
          {message.role === "assistant" ? "Twiggy Genie" : "You"}
        </span>

        <div className="message-bubble">
          {message.content}
        </div>
      </div>
    </div>
  );
}

export default MessageBubble;
