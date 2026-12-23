import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";
import calculateDeliveryETA from "./deliveryEtaService.js";

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const searchRestaurants = async (filters, user) => {
  const query = {
    is_open: true
  };

  const city = filters.city || user.city;

  if (city) {
    query.city = new RegExp(`^${escapeRegex(city.trim())}$`, "i");
  }

  if (filters.cuisine) {
    query.cuisine = new RegExp(
      escapeRegex(filters.cuisine.trim()),
      "i"
    );
  }

  if (filters.minRating !== undefined) {
    const minRating = Number(filters.minRating);

    if (!Number.isFinite(minRating) || minRating < 0 || minRating > 5) {
      throw new Error("Minimum rating must be between 0 and 5");
    }

    query.rating = { $gte: minRating };
  }

  const restaurants = await Restaurant.find(query).lean();

  if (restaurants.length === 0) {
    return [];
  }

  const restaurantIds = restaurants.map(
    (restaurant) => restaurant.id
  );

  const dishQuery = {
    restaurant_id: { $in: restaurantIds }
  };

  if (user.diet === "veg") {
    dishQuery.veg_type = "veg";
  } else if (user.diet === "jain") {
    dishQuery.veg_type = "veg";
    dishQuery.jain_friendly = true;
  } else if (user.diet === "eggetarian") {
    dishQuery.veg_type = { $in: ["veg", "egg"] };
  }

  if (filters.vegetarian === "true") {
    dishQuery.veg_type = "veg";
  }

  const allergens = Array.isArray(user.allergens)
    ? user.allergens
        .filter((allergen) => typeof allergen === "string")
        .map((allergen) => allergen.trim())
        .filter(Boolean)
    : [];

  if (allergens.length > 0) {
    dishQuery.allergens = {
      $nin: allergens.map(
        (allergen) => new RegExp(`^${escapeRegex(allergen)}$`, "i")
      )
    };
  }

  const requestedMaxPrice =
    filters.maxPrice !== undefined
      ? Number(filters.maxPrice)
      : Number(user.default_budget);

  if (
    !Number.isFinite(requestedMaxPrice) ||
    requestedMaxPrice < 0
  ) {
    throw new Error("Maximum price must be a valid non-negative number");
  }

  dishQuery.price = { $lte: requestedMaxPrice };

  const matchingRestaurantIds = await Dish.distinct(
    "restaurant_id",
    dishQuery
  );

  let matchingRestaurants = restaurants.filter(
    (restaurant) => matchingRestaurantIds.includes(restaurant.id)
  );

  if (
    user.latitude !== undefined &&
    user.longitude !== undefined
  ) {
    matchingRestaurants = await Promise.all(
      matchingRestaurants.map(async (restaurant) => {
        const dish = await Dish.findOne({
          ...dishQuery,
          restaurant_id: restaurant.id
        })
          .sort({ prep_minutes: 1 })
          .lean();

        const deliveryEta = dish
          ? calculateDeliveryETA(
              {
                lat: restaurant.lat,
                lng: restaurant.lng,
                prep_minutes: dish.prep_minutes
              },
              user.latitude,
              user.longitude
            )
          : null;

        return {
          ...restaurant,
          delivery_eta: deliveryEta
        };
      })
    );
  }

  return matchingRestaurants;
};

export default searchRestaurants;