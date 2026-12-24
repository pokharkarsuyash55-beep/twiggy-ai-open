import "dotenv/config";
import mongoose from "mongoose";
import connectDatabase from "../../../../packages/database/src/connection.js";
import User from "../../../../packages/database/src/models/User.js";
import Cart from "../../../../packages/database/src/models/Cart.js";
import Dish from "../../../../packages/database/src/models/Dish.js";
import { addToCart } from "./cartService.js";

const testCartService = async () => {
  let user;

  try {
    await connectDatabase();

    user = await User.create({
      name: "Cart Test User",
      email: `carttest${Date.now()}@example.com`,
      diet: "veg",
      allergens: ["peanut"],
      city: "Pune",
      default_budget: 500
    });

    const cart = await addToCart("D0104", 2, user);

    console.log("\nCART SERVICE TEST");
    console.log("=================");
    console.log("Restaurant:", cart.restaurant_id);
    console.log("Dish:", cart.items[0].name);
    console.log("Quantity:", cart.items[0].quantity);
    console.log("Unit price:", cart.items[0].unit_price);
    console.log("Subtotal:", cart.subtotal);

    if (cart.subtotal !== 286) {
      throw new Error("Cart subtotal calculation failed");
    }

    console.log("\nSubtotal calculation passed");

    const anotherRestaurantDish = await Dish.findOne({
      restaurant_id: { $ne: "R005" },
      veg_type: "veg"
    }).lean();

    if (anotherRestaurantDish) {
      try {
        await addToCart(anotherRestaurantDish.id, 1, user);
        throw new Error("Different restaurant restriction failed");
      } catch (error) {
        if (
          error.message ===
          "Your cart already contains dishes from another restaurant"
        ) {
          console.log("Different restaurant restriction passed");
        } else {
          throw error;
        }
      }
    }

    const peanutDish = await Dish.findOne({
      veg_type: "veg",
      allergens: {
        $regex: /^peanut$/i
      }
    }).lean();

    if (peanutDish) {
      try {
        await addToCart(peanutDish.id, 1, user);
        throw new Error("Allergen restriction failed");
      } catch (error) {
        if (
          error.message ===
          "This dish violates your dietary or allergen restrictions"
        ) {
          console.log("Peanut allergen restriction passed");
        } else {
          throw error;
        }
      }
    } else {
      console.log("No peanut-containing vegetarian dish found; allergen test skipped");
    }

    console.log("\nCart service test successful");
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (user) {
      await Cart.deleteOne({ user_id: user._id });
      await User.deleteOne({ _id: user._id });
    }

    await mongoose.connection.close();
  }
};

testCartService();
