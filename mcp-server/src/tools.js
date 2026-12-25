import { createHash } from "crypto";
import { z } from "zod";
import commerceApi from "./commerceApi.js";

const pendingConfirmations = new Map();

const getUserKey = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

const getPreviewData = (response) => {
  return response.preview || response.data || response;
};

const sanitizeToolData = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeToolData);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key.toLowerCase() !== "description")
        .map(([key, item]) => [key, sanitizeToolData(item)])
    );
  }

  return value;
};

const sendResult = (data) => ({
  content: [
    {
      type: "text",
      text: JSON.stringify(sanitizeToolData(data), null, 2)
    }
  ]
});

const sendError = (error) => ({
  content: [
    {
      type: "text",
      text: error.message || "An unexpected error occurred"
    }
  ],
  isError: true
});

const registerTools = (server, token) => {
  const userKey = getUserKey(token);

  server.registerTool(
    "search_restaurants",
    {
      description: "Search open restaurants using city, cuisine, rating, vegetarian and price filters. Dietary and allergen restrictions are enforced by the Commerce API.",
      inputSchema: {
        city: z.string().optional(),
        cuisine: z.string().optional(),
        minRating: z.number().min(0).max(5).optional(),
        maxPrice: z.number().min(0).optional(),
        vegetarian: z.boolean().optional()
      }
    },
    async (args) => {
      try {
        const result = await commerceApi.searchRestaurants(token, args);
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "get_menu",
    {
      description: "Get the available menu for a restaurant. The Commerce API applies the authenticated user's dietary and allergen restrictions.",
      inputSchema: {
        restaurant_id: z.string().min(1),
        maxPrice: z.number().min(0).optional()
      }
    },
    async ({ restaurant_id, maxPrice }) => {
      try {
        const result = await commerceApi.getMenu(
          token,
          restaurant_id,
          { maxPrice }
        );
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "add_to_cart",
    {
      description: "Add a dish to the authenticated user's cart. The Commerce API checks dietary restrictions, allergens, restaurant availability and budget.",
      inputSchema: {
        dish_id: z.string().min(1),
        quantity: z.number().int().min(1).max(20)
      }
    },
    async ({ dish_id, quantity }) => {
      try {
        const result = await commerceApi.addToCart(
          token,
          dish_id,
          quantity
        );
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "view_cart",
    {
      description: "View the authenticated user's current shopping cart and subtotal.",
      inputSchema: {}
    },
    async () => {
      try {
        const result = await commerceApi.viewCart(token);
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "preview_order",
    {
      description: "Generate an order preview with item details, delivery address and total. Always show this preview to the user and wait for explicit approval before placing the order.",
      inputSchema: {}
    },
    async () => {
      try {
        const result = await commerceApi.previewOrder(token);
        const preview = getPreviewData(result);

        if (!preview.confirmation_id || !preview.expires_at) {
          throw new Error("Commerce API did not return a valid order confirmation");
        }

        pendingConfirmations.set(userKey, {
          confirmation_id: preview.confirmation_id,
          expires_at: new Date(preview.expires_at).getTime(),
          requires_additional_confirmation:
            preview.requires_additional_confirmation === true
        });

        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "place_order",
    {
      description: "Place an order only after the user has explicitly approved the displayed preview. Requires the latest valid preview confirmation ID and user_confirmed=true. For orders above INR 2000, additional_confirmation=true requires a separate explicit approval.",
      inputSchema: {
        confirmation_id: z.string().uuid(),
        user_confirmed: z.boolean(),
        additional_confirmation: z.boolean().optional()
      }
    },
    async ({
      confirmation_id,
      user_confirmed,
      additional_confirmation = false
    }) => {
      try {
        if (user_confirmed !== true) {
          throw new Error("Explicit user approval is required before placing an order");
        }

        const pending = pendingConfirmations.get(userKey);

        if (!pending || pending.confirmation_id !== confirmation_id) {
          throw new Error("No matching order preview found. Generate a new preview first.");
        }

        if (Date.now() >= pending.expires_at) {
          pendingConfirmations.delete(userKey);
          throw new Error("Order preview has expired. Generate a new preview.");
        }

        if (
          pending.requires_additional_confirmation &&
          additional_confirmation !== true
        ) {
          throw new Error("A separate additional confirmation is required for orders above INR 2000.");
        }

        const result = await commerceApi.placeOrder(
          token,
          confirmation_id,
          additional_confirmation
        );

        pendingConfirmations.delete(userKey);

        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "track_order",
    {
      description: "Track an order belonging to the authenticated user.",
      inputSchema: {
        order_id: z.string().min(1)
      }
    },
    async ({ order_id }) => {
      try {
        const result = await commerceApi.trackOrder(token, order_id);
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );

  server.registerTool(
    "cancel_order",
    {
      description: "Cancel an eligible order belonging to the authenticated user. The Commerce API enforces cancellation rules.",
      inputSchema: {
        order_id: z.string().min(1)
      }
    },
    async ({ order_id }) => {
      try {
        const result = await commerceApi.cancelOrder(token, order_id);
        return sendResult(result);
      } catch (error) {
        return sendError(error);
      }
    }
  );
};

export default registerTools;