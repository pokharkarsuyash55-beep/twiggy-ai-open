import searchRestaurants from "../services/restaurantService.js";

export const getRestaurants = async (req, res) => {
  try {
    const restaurants = await searchRestaurants(
      req.query,
      req.user
    );

    return res.status(200).json({
      success: true,
      count: restaurants.length,
      restaurants
    });
  } catch (error) {
    console.error("Restaurant search error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to search restaurants"
    });
  }
};