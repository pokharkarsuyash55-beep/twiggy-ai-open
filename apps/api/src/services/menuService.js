
import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";

const getRestaurantMenu = async (restaurantId, filters, user) => {
  const restaurant = await Restaurant.findOne({
    id: restaurantId
  }).lean();

  if (!restaurant) {
    return null;
  }

  const query = {
    restaurant_id: restaurantId
  };

  if (user.diet === "veg") {
    query.veg_type = "veg";
  } else if (user.diet === "jain") {
    query.veg_type = "veg";
    query.jain_friendly = true;
  } else if (user.diet === "eggetarian") {
    query.veg_type = { $in: ["veg", "egg"] };
  }

  const allergens = Array.isArray(user.allergens)
    ? user.allergens
        .filter((allergen) => typeof allergen === "string")
        .map((allergen) => allergen.trim())
        .filter(Boolean)
    : [];

  if (allergens.length > 0) {
    query.allergens = {
      $nin: allergens.map(
        (allergen) =>
          new RegExp(
            `^${allergen.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i"
          )
      )
    };
  }

  if (filters.maxPrice !== undefined) {
    const maxPrice = Number(filters.maxPrice);

    if (!Number.isFinite(maxPrice) || maxPrice < 0) {
      throw new Error("Maximum price must be a valid non-negative number");
    }

    query.price = { $lte: maxPrice };
  }

  const dishes = await Dish.find(query)
    .sort({ rating: -1, price: 1 })
    .lean();

  return {
    restaurant,
    count: dishes.length,
    dishes
  };
};

export default getRestaurantMenu;
