import getRestaurantMenu from "../services/menuService.js";

export const getMenu = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    if (!restaurantId || !/^R\d{3}$/.test(restaurantId)) {
      return res.status(400).json({
        success: false,
        message: "A valid restaurant ID is required"
      });
    }

    const result = await getRestaurantMenu(
      restaurantId,
      req.query,
      req.user
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found"
      });
    }

    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error("Menu retrieval error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
