import { randomUUID } from "crypto";
import Cart from "../../../../packages/database/src/models/Cart.js";
import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";
import OrderConfirmation from "../../../../packages/database/src/models/OrderConfirmation.js";
import { isDishAllowed } from "./cartService.js";
import calculateOrderPricing from "../utils/orderPricing.js";

const previewOrder = async (user) => {
  const cart = await Cart.findOne({
    user_id: user._id
  });

  if (!cart || cart.items.length === 0) {
    throw new Error("Your cart is empty");
  }

  if (!user.address || !user.address.trim()) {
    throw new Error("Please add a delivery address before previewing your order");
  }

  const restaurant = await Restaurant.findOne({
    id: cart.restaurant_id
  }).lean();

  if (!restaurant || !restaurant.is_open) {
    throw new Error("Restaurant is unavailable or closed");
  }

  const verifiedItems = [];

  for (const cartItem of cart.items) {
    const dish = await Dish.findOne({
      id: cartItem.dish_id,
      restaurant_id: cart.restaurant_id
    }).lean();

    if (!dish) {
      throw new Error(`Dish ${cartItem.dish_id} is no longer available`);
    }

    if (!isDishAllowed(dish, user)) {
      throw new Error(`${dish.name} violates your dietary or allergen restrictions`);
    }

    verifiedItems.push({
      dish_id: dish.id,
      name: dish.name,
      quantity: cartItem.quantity,
      unit_price: dish.price,
      total_price: dish.price * cartItem.quantity
    });
  }

  const pricing = calculateOrderPricing(verifiedItems, 0);

  if (pricing.total_amount > Number(user.default_budget || 500)) {
    throw new Error("Order total exceeds your default budget");
  }

  const confirmationId = randomUUID();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  const confirmation = await OrderConfirmation.create({
    confirmation_id: confirmationId,
    user_id: user._id,
    cart_id: cart._id,
    restaurant_id: restaurant.id,
    items: verifiedItems.map((item) => ({
      dish_id: item.dish_id,
      quantity: item.quantity,
      unit_price: item.unit_price
    })),
    total_amount: pricing.total_amount,
    delivery_address: user.address,
    expires_at: expiresAt,
    is_used: false
  });

  return {
    confirmation_id: confirmation.confirmation_id,
    expires_at: confirmation.expires_at,
    requires_additional_confirmation: pricing.total_amount > 2000,
    restaurant: {
      id: restaurant.id,
      name: restaurant.name
    },
    items: verifiedItems,
    subtotal: pricing.subtotal,
    delivery_fee: pricing.delivery_fee,
    total_amount: pricing.total_amount,
    delivery_address: user.address,
    message: "Review your order and explicitly confirm before placing it."
  };
};

export { previewOrder };
