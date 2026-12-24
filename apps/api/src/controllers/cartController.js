import Cart from "../../../../packages/database/src/models/Cart.js";
import {
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from "../services/cartService.js";

export const addCartItem = async (req, res) => {
  try {
    const { dish_id, quantity } = req.body;
    const cart = await addToCart(dish_id, quantity, req.user);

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

export const updateCartItemQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await updateCartItem(
      req.params.dishId,
      quantity,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      cart
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteCartItem = async (req, res) => {
  try {
    const cart = await removeCartItem(
      req.params.dishId,
      req.user
    );

    return res.status(200).json({
      success: true,
      message: "Cart item removed successfully",
      cart
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const deleteCart = async (req, res) => {
  try {
    await clearCart(req.user);

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully"
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
