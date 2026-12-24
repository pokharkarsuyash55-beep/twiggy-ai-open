
import Cart from "../../../../packages/database/src/models/Cart.js";
import { addToCart } from "../services/cartService.js";

export const addCartItem = async (req, res) => {
  try {
    const { dish_id, quantity } = req.body;

    const cart = await addToCart(
      dish_id,
      quantity,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: "Dish added to cart successfully",
      cart
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user_id: req.user._id
    }).lean();

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Your cart is empty",
        cart: null
      });
    }

    return res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve cart"
    });
  }
};
