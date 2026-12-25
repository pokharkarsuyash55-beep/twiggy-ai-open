const API_BASE_URL = process.env.COMMERCE_API_URL || "http://localhost:5000/api";

const commerceApiRequest = async (endpoint, token, options = {}) => {
  if (!token || typeof token !== "string") {
    throw new Error("Authentication token is required");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Commerce API returned an invalid response");
  }

  if (!response.ok) {
    throw new Error(data.message || `Commerce API request failed with status ${response.status}`);
  }

  return data;
};

const commerceApi = {
  searchRestaurants: (token, filters = {}) => {
    const query = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, String(value));
      }
    });

    return commerceApiRequest(`/restaurants?${query.toString()}`, token);
  },

  getMenu: (token, restaurantId, filters = {}) => {
    const query = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.set(key, String(value));
      }
    });

    return commerceApiRequest(
      `/menu/${encodeURIComponent(restaurantId)}?${query.toString()}`,
      token
    );
  },

  addToCart: (token, dishId, quantity) => {
    return commerceApiRequest("/cart/items", token, {
      method: "POST",
      body: { dish_id: dishId, quantity }
    });
  },

  viewCart: (token) => {
    return commerceApiRequest("/cart", token);
  },

  previewOrder: (token) => {
    return commerceApiRequest("/orders/preview", token, {
      method: "POST",
      body: {}
    });
  },

  placeOrder: (token, confirmationId, additionalConfirmation = false) => {
    return commerceApiRequest("/orders/place", token, {
      method: "POST",
      body: {
        confirmation_id: confirmationId,
        additional_confirmation: additionalConfirmation
      }
    });
  },

  trackOrder: (token, orderId) => {
    return commerceApiRequest(
      `/orders/track/${encodeURIComponent(orderId)}`,
      token
    );
  },

  cancelOrder: (token, orderId) => {
    return commerceApiRequest(
      `/orders/cancel/${encodeURIComponent(orderId)}`,
      token,
      { method: "PATCH", body: {} }
    );
  }
};

export default commerceApi;