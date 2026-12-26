function ChatInput({ value, onChange, onSend, disabled }) {
  const handleSubmit = (event) => {
    event.preventDefault();

    if (value.trim() && !disabled) {
      onSend();
    }
  };

  return (
    <form className="chat-input-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Ask me what you'd like to eat..."
        disabled={disabled}
      />

      <button type="submit" disabled={disabled || !value.trim()}>
        Send
      </button>
    </form>
  );
}

export default ChatInput;
