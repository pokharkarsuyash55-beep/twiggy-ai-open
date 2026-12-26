function ToolTrace({ tools }) {
  return (
    <div className="tool-trace">
      <h3>Activity</h3>

      {tools.length === 0 ? (
        <p>No tool activity yet.</p>
      ) : (
        tools.map((tool, index) => (
          <div className="tool-item" key={`${tool.name}-${index}`}>
            <span className="tool-status">✓</span>
            <div>
              <strong>{tool.name}</strong>
              <p>{tool.message}</p>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default ToolTrace;
