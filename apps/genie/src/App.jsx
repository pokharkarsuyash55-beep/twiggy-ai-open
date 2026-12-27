import { useState } from "react";
import ChatWindow from "./components/ChatWindow";
import ChatInput from "./components/ChatInput";
import ToolTrace from "./components/ToolTrace";
import CartPanel from "./components/CartPanel";
import ProfilePage from "./components/ProfilePage";
import {
  createEvaluationSession,
  initializeMcp,
  callTool,
  getProfile,
  updateProfile
} from "./services/api";
import "./App.css";

function App() {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content: "Hello! I'm Twiggy Genie. Connect to start exploring restaurants and ordering food."
    }
  ]);
  const [tools, setTools] = useState([]);
  const [cart, setCart] = useState(null);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState("");
  const [profileError, setProfileError] = useState("");

  const addMessage = (role, content) => {
    setMessages(previous => [
      ...previous,
      {
        id: Date.now() + Math.random(),
        role,
        content
      }
    ]);
  };

  const connect = async () => {
    try {
      setConnecting(true);

      await createEvaluationSession({
        diet: "veg",
        allergens: ["peanut"],
        city: "Pune",
        budget: 500
      });

      await initializeMcp();

      setConnected(true);

      addMessage(
        "assistant",
        "You're connected! Your demo profile is vegetarian, peanut-free, located in Pune, with a ₹500 budget. Try asking me to find restaurants."
      );
    } catch (error) {
      addMessage("assistant", `Connection failed: ${error.message}`);
    } finally {
      setConnecting(false);
    }
  };

  const handleOpenProfile = async () => {
    if (!connected || profileLoading) return;

    try {
      setProfileLoading(true);
      setProfileError("");
      setProfileStatus("");

      const data = await getProfile();

      setProfile(data);
      setProfileOpen(true);
    } catch (error) {
      setProfileError(`Could not load profile: ${error.message}`);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSaveProfile = async (form) => {
    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileStatus("");

      const updatedProfile = await updateProfile(form);

      setProfile(updatedProfile);
      setProfileStatus("Profile saved successfully.");
    } catch (error) {
      setProfileError(`Could not save profile: ${error.message}`);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCloseProfile = () => {
    setProfileOpen(false);
    setProfileError("");
    setProfileStatus("");
  };

  const executeTool = async (name, args = {}) => {
    setTools(previous => [
      ...previous,
      {
        name,
        message: "Running..."
      }
    ]);

    try {
      const result = await callTool(name, args);

      setTools(previous => previous.map((tool, index) =>
        index === previous.length - 1
          ? { ...tool, message: "Completed successfully" }
          : tool
      ));

      return result;
    } catch (error) {
      setTools(previous => previous.map((tool, index) =>
        index === previous.length - 1
          ? { ...tool, message: `Failed: ${error.message}` }
          : tool
      ));

      throw error;
    }
  };

  const getToolData = (result) => {
    const text = result?.content
      ?.filter(item => item.type === "text")
      .map(item => item.text)
      .join("\n");

    if (!text) return result;

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const findValue = (value, key) => {
    if (!value || typeof value !== "object") return null;

    if (Object.prototype.hasOwnProperty.call(value, key)) {
      return value[key];
    }

    for (const item of Object.values(value)) {
      const found = findValue(item, key);
      if (found !== null && found !== undefined) return found;
    }

    return null;
  };

  const formatRestaurants = (data) => {
    const restaurants = data?.restaurants;

    if (!Array.isArray(restaurants)) {
      return formatGenericData(data);
    }

    if (restaurants.length === 0) {
      return "No restaurants found matching your preferences.";
    }

    const lines = [
      `Found ${restaurants.length} restaurants matching your preferences:`,
      ""
    ];

    restaurants.forEach((restaurant, index) => {
      lines.push(
        `${index + 1}. ${restaurant.name || "Restaurant"}`,
        `   ID: ${restaurant.id || "N/A"}`,
        `   Cuisine: ${restaurant.cuisine || "N/A"}`,
        `   Rating: ${restaurant.rating ?? "N/A"} / 5`,
        `   City: ${restaurant.city || "N/A"}`,
        `   Status: ${restaurant.is_open ? "Open" : "Closed"}`,
        `   Price band: ${restaurant.price_band ?? "N/A"}`,
        ""
      );
    });

    lines.push("To view a restaurant's menu, type: Show menu for R005");

    return lines.join("\n");
  };

  const formatMenu = (data) => {
    const dishes =
      data?.dishes ||
      data?.menu?.dishes ||
      data?.menu_items ||
      (Array.isArray(data?.menu) ? data.menu : null);

    if (!Array.isArray(dishes)) {
      return formatGenericData(data);
    }

    if (dishes.length === 0) {
      return "No dishes found matching your preferences.";
    }

    const restaurantName =
      data?.restaurant?.name ||
      data?.restaurant_name ||
      data?.name ||
      "Restaurant";

    const lines = [
      `Menu for ${restaurantName}`,
      `Found ${dishes.length} dishes:`,
      ""
    ];

    dishes.forEach((dish, index) => {
      lines.push(
        `${index + 1}. ${dish.name || "Dish"}`,
        `   Dish ID: ${dish.id || dish.dish_id || "N/A"}`,
        `   Price: ₹${dish.price ?? "N/A"}`,
        `   Type: ${dish.veg_type || "N/A"}`,
        `   Rating: ${dish.rating ?? "N/A"} / 5`,
        `   Jain friendly: ${dish.jain_friendly ? "Yes" : "No"}`,
        `   Spice level: ${dish.spice_level ?? "N/A"}`,
        ""
      );
    });

    lines.push("To add a dish, type: Add D0001 quantity 1");

    return lines.join("\n");
  };

  const formatGenericData = (data) => {
    if (typeof data === "string") return data;

    if (!data || typeof data !== "object") {
      return String(data ?? "No information returned.");
    }

    const lines = [];

    const formatValue = (value, prefix = "") => {
      if (value === null || value === undefined) return;

      if (Array.isArray(value)) {
        value.forEach((item, index) => {
          formatValue(item, `${prefix}[${index + 1}] `);
        });
        return;
      }

      if (typeof value === "object") {
        Object.entries(value).forEach(([key, item]) => {
          formatValue(item, `${prefix}${key.replaceAll("_", " ")}: `);
        });
        return;
      }

      lines.push(`${prefix}${value}`);
    };

    Object.entries(data).forEach(([key, value]) => {
      formatValue(value, `${key.replaceAll("_", " ")}: `);
    });

    return lines.join("\n") || "No information returned.";
  };

  const refreshCart = async () => {
    const result = await executeTool("view_cart");
    const data = getToolData(result);

    setCart(data?.cart || null);

    return data;
  };

  const handleSend = async (messageText = input) => {
    const text = messageText.trim();

    if (!text || loading) return;

    setInput("");
    addMessage("user", text);

    if (!connected) {
      addMessage("assistant", "Please connect to Twiggy Genie first.");
      return;
    }

    setLoading(true);

    try {
      const message = text.toLowerCase();
      let result;

      if (pendingConfirmation && ["yes", "confirm", "place order"].includes(message)) {
        if (pendingConfirmation.requiresAdditionalConfirmation) {
          setPendingConfirmation({
            ...pendingConfirmation,
            awaitingAdditionalConfirmation: true
          });

          addMessage(
            "assistant",
            "Your order exceeds ₹2,000. Please review the amount and explicitly reply YES AGAIN to provide the additional confirmation."
          );

          return;
        }

        result = await executeTool("place_order", {
          confirmation_id: pendingConfirmation.confirmationId,
          user_confirmed: true
        });

        setPendingConfirmation(null);

        addMessage("assistant", formatGenericData(getToolData(result)));

        await refreshCart();
        return;
      }

      if (
        pendingConfirmation?.awaitingAdditionalConfirmation &&
        message === "yes again"
      ) {
        result = await executeTool("place_order", {
          confirmation_id: pendingConfirmation.confirmationId,
          user_confirmed: true,
          additional_confirmation: true
        });

        setPendingConfirmation(null);

        addMessage("assistant", formatGenericData(getToolData(result)));

        await refreshCart();
        return;
      }

      if (message.includes("search") || message.includes("restaurant") || message.includes("food") || message.includes("vegetarian") || message.includes("veg")) {
        result = await executeTool("search_restaurants", {
          city: "Pune",
          maxPrice: 500,
          vegetarian: message.includes("vegetarian") || message.includes("veg") ? "true" : undefined
        });

        addMessage("assistant", formatRestaurants(getToolData(result)));
      } else if (message.includes("menu")) {
        const restaurantId = text.match(/R\d{3}/i)?.[0];

        if (!restaurantId) {
          addMessage("assistant", "Please provide a restaurant ID, such as R005, to view its menu.");
          return;
        }

        result = await executeTool("get_menu", {
          restaurant_id: restaurantId.toUpperCase(),
          maxPrice: 500
        });

        addMessage("assistant", formatMenu(getToolData(result)));
      } else if (message.includes("add")) {
        const dishId = text.match(/D\d{4}/i)?.[0];
        const quantity = Number(text.match(/quantity\s+(\d+)/i)?.[1] || 1);

        if (!dishId) {
          addMessage("assistant", "Please provide a dish ID, such as D0001. You can also specify quantity 2.");
          return;
        }

        result = await executeTool("add_to_cart", {
          dish_id: dishId.toUpperCase(),
          quantity
        });

        addMessage("assistant", formatGenericData(getToolData(result)));

        await refreshCart();
      } else if (message.includes("cart")) {
        const data = await refreshCart();
        addMessage("assistant", formatGenericData(data));
      } else if (message.includes("preview") || message.includes("checkout")) {
        result = await executeTool("preview_order");
        const data = getToolData(result);

        const confirmationId = findValue(data, "confirmation_id");
        const total = Number(findValue(data, "total_amount") || 0);
        const requiresAdditionalConfirmation = total > 2000;

        if (!confirmationId) {
          throw new Error("Order preview did not contain a confirmation ID.");
        }

        setPendingConfirmation({
          confirmationId,
          requiresAdditionalConfirmation,
          awaitingAdditionalConfirmation: false
        });

        addMessage(
          "assistant",
          `${formatGenericData(data)}\n\nPlease review this order preview. Reply YES to place the order.`
        );
      } else if (message === "yes" || message === "confirm" || message === "place order") {
        addMessage("assistant", "There is no pending order preview. Please request a preview first.");
      } else if (message.includes("track")) {
        const orderId = text.match(/TWG-[A-Z0-9-]+/i)?.[0];

        if (!orderId) {
          addMessage("assistant", "Please provide your order ID, for example TWG-12345.");
          return;
        }

        result = await executeTool("track_order", {
          order_id: orderId
        });

        addMessage("assistant", formatGenericData(getToolData(result)));
      } else if (message.includes("cancel")) {
        const orderId = text.match(/TWG-[A-Z0-9-]+/i)?.[0];

        if (!orderId) {
          addMessage("assistant", "Please provide the order ID you want to cancel.");
          return;
        }

        result = await executeTool("cancel_order", {
          order_id: orderId
        });

        addMessage("assistant", formatGenericData(getToolData(result)));
      } else {
        addMessage(
          "assistant",
          "I can search restaurants, show menus, add dishes to your cart, preview orders, place approved orders, track orders, and cancel eligible orders. Try one of the suggestions below."
        );
      }
    } catch (error) {
      addMessage("assistant", `Sorry, something went wrong: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">🍽️</span>
          <div>
            <h1>Twiggy Genie</h1>
            <p>AI Food Ordering Assistant</p>
          </div>
        </div>

        <div className="header-actions">
          {connected && (
            <button
              type="button"
              className="profile-nav-button"
              onClick={handleOpenProfile}
              disabled={profileLoading}
            >
              {profileLoading ? "Loading..." : "My Profile"}
            </button>
          )}

          <button
            className="connect-button"
            onClick={connect}
            disabled={connected || connecting}
          >
            {connected ? "Connected" : connecting ? "Connecting..." : "Connect"}
          </button>
        </div>
      </header>

      {profileOpen ? (
        <main className="app-main profile-main">
          {profileError && (
            <div className="profile-alert profile-alert-error">
              {profileError}
            </div>
          )}

          {profileStatus && (
            <div className="profile-alert profile-alert-success">
              {profileStatus}
            </div>
          )}

          <ProfilePage
            profile={profile}
            onSave={handleSaveProfile}
            onBack={handleCloseProfile}
            saving={profileSaving}
          />
        </main>
      ) : (
        <main className="app-main">
          <section className="chat-section">
            <ChatWindow messages={messages} />

            {connected && (
              <div className="suggestion-panel">
                <p>Try asking:</p>
                <div className="suggestion-buttons">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend("Find restaurants in Pune")}
                  >
                    🍽️ Find restaurants
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend("Find vegetarian restaurants")}
                  >
                    🥗 Vegetarian restaurants
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend("Show my cart")}
                  >
                    🛒 View my cart
                  </button>

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend("Show menu for R005")}
                  >
                    📋 Explore menu
                  </button>
                </div>
              </div>
            )}

            {loading && (
              <div className="loading-message">
                Twiggy Genie is working...
              </div>
            )}

            <ChatInput
              value={input}
              onChange={setInput}
              onSend={handleSend}
              disabled={!connected || loading}
            />
          </section>

          <aside className="side-section">
            <CartPanel
              cart={cart}
              onRefresh={refreshCart}
            />

            <ToolTrace tools={tools} />
          </aside>
        </main>
      )}

      <footer className="app-footer">
        Twiggy Genie · Demo Ordering Platform
      </footer>
    </div>
  );
}

export default App;
