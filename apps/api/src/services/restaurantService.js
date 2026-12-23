import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";
import calculateDeliveryETA from "./deliveryEtaService.js";

const searchRestaurants = async (filters, user) => {
  const query = {};

  const city = filters.city || user.city;

  if (city) {
    query.city = new RegExp(`^${city}$`, "i");
  }

  if (filters.cuisine) {
    query.cuisine = new RegExp(filters.cuisine, "i");
  }

  if (filters.minRating !== undefined) {
    query.rating = { $gte: Number(filters.minRating) };
  }

  if (filters.isOpen !== undefined) {
    query.is_open = filters.isOpen === "true";
  }

  let restaurants = await Restaurant.find(query).lean();

  if (filters.vegetarian === "true") {
    const restaurantIds = restaurants.map(
      (restaurant) => restaurant.id
    );

    const vegetarianDishes = await Dish.distinct(
      "restaurant_id",
      {
        restaurant_id: { $in: restaurantIds },
        veg_type: "veg"
      }
    );

    restaurants = restaurants.filter((restaurant) =>
      vegetarianDishes.includes(restaurant.id)
    );
  }

  if (filters.maxPrice !== undefined) {
    const restaurantIds = restaurants.map(
      (restaurant) => restaurant.id
    );

    const affordableRestaurants = await Dish.distinct(
      "restaurant_id",
      {
        restaurant_id: { $in: restaurantIds },
        price: { $lte: Number(filters.maxPrice) }
      }
    );

    restaurants = restaurants.filter((restaurant) =>
      affordableRestaurants.includes(restaurant.id)
    );
  }

  if (
    user.latitude !== undefined &&
    user.longitude !== undefined
  ) {
    restaurants = await Promise.all(
      restaurants.map(async (restaurant) => {
        const cheapestDish = await Dish.findOne({
          restaurant_id: restaurant.id
        })
          .sort({ prep_minutes: 1 })
          .lean();

        const eta = cheapestDish
          ? calculateDeliveryETA(
              {
                lat: restaurant.lat,
                lng: restaurant.lng,
                prep_minutes: cheapestDish.prep_minutes
              },
              user.latitude,
              user.longitude
            )
          : null;

        return {
          ...restaurant,
          delivery_eta: eta
        };
      })
    );
  }

  return restaurants;
};

export default searchRestaurants;