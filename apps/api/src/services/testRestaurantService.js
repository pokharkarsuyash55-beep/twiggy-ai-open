import "dotenv/config";
import mongoose from "mongoose";
import connectDatabase from "../../../../packages/database/src/connection.js";
import User from "../../../../packages/database/src/models/User.js";
import searchRestaurants from "./restaurantService.js";

const testRestaurantService = async () => {
  try {
    await connectDatabase();

    const user = await User.findOne({
      name: "Evaluation User",
      city: "Pune"
    });

    if (!user) {
      throw new Error("Pune evaluation user not found");
    }

    const restaurants = await searchRestaurants(
      {
        city: "Pune",
        vegetarian: "true",
        maxPrice: 300
      },
      user
    );

    console.log("\nRESTAURANT SEARCH TEST");
    console.log("======================");
    console.log("City: Pune");
    console.log("Vegetarian: Yes");
    console.log("Maximum dish price: ₹300");
    console.log("Restaurants found:", restaurants.length);

    console.log("\nFIRST 5 RESTAURANTS");

    restaurants.slice(0, 5).forEach((restaurant) => {
      console.log({
        id: restaurant.id,
        name: restaurant.name,
        cuisine: restaurant.cuisine,
        rating: restaurant.rating,
        is_open: restaurant.is_open
      });
    });

    console.log("\nRestaurant search test successful");
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

testRestaurantService();