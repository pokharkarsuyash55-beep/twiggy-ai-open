
import "dotenv/config";
import mongoose from "mongoose";
import connectDatabase from "../../../../packages/database/src/connection.js";
import User from "../../../../packages/database/src/models/User.js";
import getRestaurantMenu from "./menuService.js";

const testMenuService = async () => {
  try {
    await connectDatabase();

    const user = await User.findOne({
      name: "Evaluation User",
      city: "Pune"
    });

    if (!user) {
      throw new Error("Pune evaluation user not found");
    }

    const result = await getRestaurantMenu(
      "R005",
      { maxPrice: 300 },
      user
    );

    console.log("\nRESTAURANT MENU TEST");
    console.log("====================");

    if (!result) {
      throw new Error("Restaurant not found");
    }

    console.log("Restaurant:", result.restaurant.name);
    console.log("User diet:", user.diet);
    console.log("Blocked allergens:", user.allergens);
    console.log("Maximum price: ₹300");
    console.log("Dishes found:", result.count);

    console.log("\nFIRST 5 DISHES");

    result.dishes.slice(0, 5).forEach((dish) => {
      console.log({
        id: dish.id,
        name: dish.name,
        veg_type: dish.veg_type,
        allergens: dish.allergens,
        price: dish.price,
        rating: dish.rating
      });
    });

    const invalidDish = result.dishes.find(
      (dish) =>
        dish.price > 300 ||
        (user.diet === "veg" && dish.veg_type !== "veg") ||
        (user.diet === "jain" &&
          (dish.veg_type !== "veg" || !dish.jain_friendly)) ||
        (user.diet === "eggetarian" &&
          !["veg", "egg"].includes(dish.veg_type)) ||
        dish.allergens.some((allergen) =>
          user.allergens.some(
            (blocked) =>
              blocked.toLowerCase() === allergen.toLowerCase()
          )
        )
    );

    if (invalidDish) {
      throw new Error(`Dietary restriction failed for ${invalidDish.name}`);
    }

    console.log("\nMenu service test successful");
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

testMenuService();
