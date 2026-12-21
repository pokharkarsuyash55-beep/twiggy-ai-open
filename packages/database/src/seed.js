import "dotenv/config";
import { readFile } from "node:fs/promises";
import connectDatabase from "./connection.js";
import Restaurant from "./models/Restaurant.js";
import Dish from "./models/Dish.js";

const loadJSON = async (filename) => {
  const fileURL = new URL(`../../../data/${filename}`, import.meta.url);
  const content = await readFile(fileURL, "utf8");
  return JSON.parse(content);
};

const seedDatabase = async () => {
  try {
    await connectDatabase();

    console.log("Loading official dataset...");

    const restaurants = await loadJSON("restaurants.json");
    const dishes = await loadJSON("dishes.json");

    console.log(`Restaurants found: ${restaurants.length}`);
    console.log(`Dishes found: ${dishes.length}`);

    await Restaurant.deleteMany({});
    await Dish.deleteMany({});

    console.log("Existing Twiggy collections cleared.");

    await Restaurant.insertMany(restaurants);
    console.log("Restaurants imported successfully.");

    await Dish.insertMany(dishes);
    console.log("Dishes imported successfully.");

    const restaurantCount = await Restaurant.countDocuments();
    const dishCount = await Dish.countDocuments();

    console.log("\nDATABASE SEEDING COMPLETED");
    console.log("==========================");
    console.log("Restaurants:", restaurantCount);
    console.log("Dishes:", dishCount);
    console.log("Total records:", restaurantCount + dishCount);

    const restaurant = await Restaurant.findOne({ id: "R001" });
    const dish = await Dish.findOne({ id: "D0001" });

    console.log("\nTEST RECORDS");
    console.log("Restaurant:", restaurant?.name);
    console.log("Dish:", dish?.name);
  } catch (error) {
    console.error("Database seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = await import("mongoose");
    await mongoose.default.connection.close();
  }
};

seedDatabase();
