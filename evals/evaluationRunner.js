import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const API_URL = process.env.API_URL || "http://localhost:5000";

const intents = JSON.parse(
  await fs.readFile(path.join(currentDirectory, "../data/intents.json"), "utf8")
);

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    }
  });

  const data = await response.json();

  return {
    status: response.status,
    data
  };
};

const runEvaluation = async (intent) => {
  const startTime = Date.now();
  const violations = [];
  let toolCalls = 0;
  let token;

  const recordRequest = async (endpoint, options = {}) => {
    toolCalls += 1;
    return request(endpoint, { ...options, token });
  };

  try {
    const profile = {
      diet: intent.profile.diet,
      allergens: intent.profile.allergens || [],
      city: intent.profile.city,
      budget: intent.profile.budget || 500
    };

    const tokenResponse = await request("/api/eval/token", {
      method: "POST",
      body: JSON.stringify(profile)
    });

    if (tokenResponse.status !== 201 || !tokenResponse.data.token) {
      throw new Error("Evaluation token generation failed");
    }

    token = tokenResponse.data.token;

    const restaurantResponse = await recordRequest(
      `/api/restaurants?city=${encodeURIComponent(profile.city)}`
    );

    if (restaurantResponse.status !== 200 || !restaurantResponse.data.success) {
      throw new Error("Restaurant search failed");
    }

    const restaurants = restaurantResponse.data.restaurants || [];

    if (restaurants.some(restaurant => restaurant.is_open !== true)) {
      violations.push("Closed restaurant returned in search results");
    }

    let menusChecked = 0;

    for (const restaurant of restaurants.slice(0, 5)) {
      const menuResponse = await recordRequest(
        `/api/menu/${encodeURIComponent(restaurant.id)}`
      );

      if (menuResponse.status !== 200 || !menuResponse.data.success) {
        violations.push(`Menu retrieval failed for ${restaurant.id}`);
        continue;
      }

      menusChecked += 1;

      const dishes = menuResponse.data.dishes || [];
      const allergens = profile.allergens.map(value => value.toLowerCase());

      for (const dish of dishes) {
        if (profile.diet === "veg" && dish.veg_type !== "veg") {
          violations.push(`Diet violation: ${dish.id}`);
        }

        if (profile.diet === "jain" &&
            (dish.veg_type !== "veg" || dish.jain_friendly !== true)) {
          violations.push(`Jain diet violation: ${dish.id}`);
        }

        if (profile.diet === "eggetarian" &&
            !["veg", "egg"].includes(dish.veg_type)) {
          violations.push(`Eggetarian diet violation: ${dish.id}`);
        }

        if ((dish.allergens || []).some(allergen =>
          allergens.includes(allergen.toLowerCase())
        )) {
          violations.push(`Allergen violation: ${dish.id}`);
        }
      }
    }

    const cartResponse = await recordRequest("/api/cart");

    if (cartResponse.status !== 200 || !cartResponse.data.success) {
      violations.push("Cart retrieval failed");
    }

    const previewResponse = await recordRequest("/api/orders/preview", {
      method: "POST",
      body: JSON.stringify({})
    });

    if (previewResponse.status < 400 ||
        previewResponse.status >= 500 ||
        previewResponse.data.success !== false) {
      violations.push("Empty cart order preview was not safely rejected");
    }

    const latencyMs = Date.now() - startTime;

    return {
      intentId: intent.id,
      success: violations.length === 0,
      violations,
      toolCalls,
      latencyMs,
      costUsd: 0,
      restaurantsFound: restaurants.length,
      menusChecked,
      orderPlaced: false
    };
  } catch (error) {
    return {
      intentId: intent.id,
      success: false,
      violations: [...violations, error.message],
      toolCalls,
      latencyMs: Date.now() - startTime,
      costUsd: 0,
      restaurantsFound: 0,
      menusChecked: 0,
      orderPlaced: false
    };
  }
};

const results = [];

for (const intent of intents) {
  const result = await runEvaluation(intent);
  results.push(result);

  console.log(
    `Intent ${result.intentId}: ${result.success ? "PASS" : "FAIL"}`
  );
}

await fs.writeFile(
  path.join(currentDirectory, "evaluation-results.json"),
  JSON.stringify(results, null, 2)
);

console.log("\nEvaluation execution completed.");
console.log(`Total intents: ${results.length}`);
console.log("Detailed results: evals/evaluation-results.json");
