const API_BASE_URL = process.env.COMMERCE_API_URL || "http://localhost:5000/api";

const authenticateRequest = async (req) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    throw new Error("Bearer authentication token is required");
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    throw new Error("Authentication token is missing");
  }

  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    }
  });

  if (!response.ok) {
    throw new Error("Authentication failed. Please provide a valid token.");
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Authentication service returned an invalid response");
  }

  return {
    token,
    user: data.user || data.profile || null
  };
};

const authMiddleware = async (req, res, next) => {
  try {
    const authenticatedUser = await authenticateRequest(req);

    req.auth = authenticatedUser;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message || "Authentication failed"
    });
  }
};

export { authenticateRequest };
export default authMiddleware;