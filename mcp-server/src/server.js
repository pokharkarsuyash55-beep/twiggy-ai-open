import "dotenv/config";
import express from "express";
import cors from "cors";
import { randomUUID } from "crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import authMiddleware from "./auth.js";
import registerTools from "./tools.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "Mcp-Session-Id",
    ],
    exposedHeaders: ["Mcp-Session-Id", "Mcp-Protocol-Version"],
  }),
);

app.use(express.json());

const PORT = Number(process.env.PORT || process.env.MCP_PORT || 5001);

const sessions = new Map();

const createMcpServer = (token) => {
  const server = new McpServer({
    name: "twiggy-genie",
    version: "1.0.0",
  });

  registerTools(server, token);

  return server;
};

app.get("/health", (req, res) => {
  res.json({
    success: true,
    service: "Twiggy Genie MCP Server",
    status: "running",
  });
});

app.post("/mcp", authMiddleware, async (req, res) => {
  let transport;
  let server;

  try {
    const sessionId = req.headers["mcp-session-id"];

    if (sessionId) {
      const session = sessions.get(sessionId);

      if (!session) {
        return res.status(404).json({
          success: false,
          message: "MCP session not found",
        });
      }

      if (
        session.userId !== String(req.auth.user?._id || req.auth.user?.id || "")
      ) {
        return res.status(403).json({
          success: false,
          message: "MCP session belongs to another user",
        });
      }

      transport = session.transport;
      await transport.handleRequest(req, res, req.body);
      return;
    }

    server = createMcpServer(req.auth.token);

    transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: () => randomUUID(),
      onsessioninitialized: (newSessionId) => {
        sessions.set(newSessionId, {
          transport,
          server,
          userId: String(req.auth.user?._id || req.auth.user?.id || ""),
        });
      },
    });

    transport.onclose = () => {
      const closedSessionId = transport.sessionId;

      if (closedSessionId) {
        sessions.delete(closedSessionId);
      }
    };

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request failed:", error.message);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "MCP server request failed",
      });
    }
  }
});

app.get("/mcp", authMiddleware, async (req, res) => {
  const sessionId = req.headers["mcp-session-id"];
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({
      success: false,
      message: "MCP session not found",
    });
  }

  const userId = String(req.auth.user?._id || req.auth.user?.id || "");

  if (session.userId !== userId) {
    return res.status(403).json({
      success: false,
      message: "MCP session belongs to another user",
    });
  }

  await session.transport.handleRequest(req, res);
});

app.delete("/mcp", authMiddleware, async (req, res) => {
  const sessionId = req.headers["mcp-session-id"];
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({
      success: false,
      message: "MCP session not found",
    });
  }

  const userId = String(req.auth.user?._id || req.auth.user?.id || "");

  if (session.userId !== userId) {
    return res.status(403).json({
      success: false,
      message: "MCP session belongs to another user",
    });
  }

  await session.transport.handleRequest(req, res);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Twiggy Genie MCP Server running on port ${PORT}`);
  console.log(`MCP endpoint: /mcp`);
  console.log(`Health endpoint: /health`);
});
