const COMMERCE_API =
  import.meta.env.VITE_COMMERCE_API_URL || "http://localhost:5000/api";
const MCP_API = import.meta.env.VITE_MCP_API_URL || "http://localhost:5001/mcp";

let authToken = null;
let sessionId = null;
let requestId = 0;

const createEvaluationSession = async (profile) => {
  const response = await fetch(`${COMMERCE_API}/eval/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  });

  const data = await response.json();

  if (!response.ok || !data.token) {
    throw new Error(data.message || "Authentication failed");
  }

  authToken = data.token;
  sessionId = null;

  return data;
};

const profileRequest = async (method, body) => {
  if (!authToken) {
    throw new Error("Please connect to Twiggy Genie first.");
  }

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${COMMERCE_API}/profile`, options);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Profile request failed");
  }

  return data.user;
};

const getProfile = async () => {
  return profileRequest("GET");
};

const updateProfile = async (profile) => {
  return profileRequest("PUT", profile);
};

const sendMcpRequest = async (body) => {
  if (!authToken) {
    throw new Error("Please create an evaluation session first");
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Authorization: `Bearer ${authToken}`,
  };

  if (sessionId) {
    headers["Mcp-Session-Id"] = sessionId;
  }

  const response = await fetch(MCP_API, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  const returnedSessionId = response.headers.get("Mcp-Session-Id");

  if (returnedSessionId) {
    sessionId = returnedSessionId;
  }

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(responseText || "MCP request failed");
  }

  if (!responseText.trim()) {
    return null;
  }

  if (responseText.includes("event:")) {
    const events = responseText.split(/\r?\n\r?\n/);

    for (const event of events) {
      const dataLine = event
        .split(/\r?\n/)
        .find((line) => line.startsWith("data:"));

      if (dataLine) {
        return JSON.parse(dataLine.slice(5).trim());
      }
    }
  }

  return JSON.parse(responseText);
};

const initializeMcp = async () => {
  const result = await sendMcpRequest({
    jsonrpc: "2.0",
    id: ++requestId,
    method: "initialize",
    params: {
      protocolVersion: "2025-11-25",
      capabilities: {},
      clientInfo: {
        name: "twiggy-genie-web",
        version: "1.0.0",
      },
    },
  });

  if (result?.error) {
    throw new Error(result.error.message);
  }

  if (!sessionId) {
    throw new Error("MCP session was not created");
  }

  await sendMcpRequest({
    jsonrpc: "2.0",
    method: "notifications/initialized",
  });

  return result;
};

const callTool = async (name, args = {}) => {
  if (!sessionId) {
    throw new Error("MCP session is not initialized");
  }

  const result = await sendMcpRequest({
    jsonrpc: "2.0",
    id: ++requestId,
    method: "tools/call",
    params: {
      name,
      arguments: args,
    },
  });

  if (result?.error) {
    throw new Error(result.error.message);
  }

  if (result?.result?.isError) {
    const message = result.result.content
      ?.map((item) => item.text || "")
      .join("\n");

    throw new Error(message || "MCP tool execution failed");
  }

  return result?.result;
};

const getSessionStatus = () => ({
  authenticated: Boolean(authToken),
  initialized: Boolean(sessionId),
});

export {
  createEvaluationSession,
  initializeMcp,
  callTool,
  getSessionStatus,
  getProfile,
  updateProfile,
};
