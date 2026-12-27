import { randomUUID } from "crypto";
import Cart from "../../../../packages/database/src/models/Cart.js";
import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";
import Order from "../../../../packages/database/src/models/Order.js";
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
    delivery_address: user.address.trim(),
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

const placeOrder = async (confirmationId, user, additionalConfirmation = false) => {
  if (!confirmationId || typeof confirmationId !== "string") {
    throw new Error("Valid confirmation ID is required");
  }

  const confirmation = await OrderConfirmation.findOne({
    confirmation_id: confirmationId,
    user_id: user._id,
    is_used: false,
    expires_at: { $gt: new Date() }
  });

  if (!confirmation) {
    throw new Error("Confirmation is invalid, expired, or already used");
  }

  if (confirmation.total_amount > 2000 && additionalConfirmation !== true) {
    throw new Error("Additional explicit confirmation is required for orders above ₹2000");
  }

  const cart = await Cart.findOne({
    _id: confirmation.cart_id,
    user_id: user._id
  });

  if (!cart || cart.restaurant_id !== confirmation.restaurant_id) {
    throw new Error("Cart has changed or is no longer available");
  }

  const restaurant = await Restaurant.findOne({
    id: confirmation.restaurant_id
  }).lean();

  if (!restaurant || !restaurant.is_open) {
    throw new Error("Restaurant is unavailable or closed");
  }

  if (!user.address || !user.address.trim()) {
    throw new Error("A valid delivery address is required");
  }

  if (user.address.trim() !== confirmation.delivery_address?.trim()) {
    throw new Error("Delivery address changed after preview. Generate a new preview");
  }

  if (cart.items.length !== confirmation.items.length) {
    throw new Error("Cart changed after preview. Generate a new preview");
  }

  const orderItems = [];

  for (const confirmedItem of confirmation.items) {
    const cartItem = cart.items.find(
      (item) => item.dish_id === confirmedItem.dish_id
    );

    if (
      !cartItem ||
      cartItem.quantity !== confirmedItem.quantity ||
      cartItem.unit_price !== confirmedItem.unit_price
    ) {
      throw new Error("Cart changed after preview. Generate a new preview");
    }

    const dish = await Dish.findOne({
      id: confirmedItem.dish_id,
      restaurant_id: confirmation.restaurant_id
    }).lean();

    if (!dish || !isDishAllowed(dish, user)) {
      throw new Error("A dish is unavailable or violates your restrictions");
    }

    if (
      dish.price !== confirmedItem.unit_price ||
      dish.price !== cartItem.unit_price
    ) {
      throw new Error("Dish price changed after preview. Generate a new preview");
    }

    orderItems.push({
      dish_id: dish.id,
      name: dish.name,
      quantity: confirmedItem.quantity,
      unit_price: dish.price,
      total_price: dish.price * confirmedItem.quantity
    });
  }

  const pricing = calculateOrderPricing(orderItems, 0);

  if (pricing.total_amount !== confirmation.total_amount) {
    throw new Error("Order total changed after preview. Generate a new preview");
  }

  if (pricing.total_amount > Number(user.default_budget || 500)) {
    throw new Error("Order total exceeds your default budget");
  }

  const reservedConfirmation = await OrderConfirmation.findOneAndUpdate(
    {
      _id: confirmation._id,
      user_id: user._id,
      is_used: false,
      expires_at: { $gt: new Date() }
    },
    {
      $set: { is_used: true }
    },
    { new: true }
  );

  if (!reservedConfirmation) {
    throw new Error("Confirmation has already been used or expired");
  }

  try {
    const orderId = `TWG-${randomUUID()}`;

    const order = await Order.create({
      order_id: orderId,
      user_id: user._id,
      restaurant_id: restaurant.id,
      restaurant_name: restaurant.name,
      items: orderItems,
      subtotal: pricing.subtotal,
      delivery_fee: pricing.delivery_fee,
      total_amount: pricing.total_amount,
      delivery_address: user.address,
      status: "placed",
      estimated_delivery_minutes: Math.max(
        ...orderItems.map((item) => {
          const dish = cart.items.find(
            (cartItem) => cartItem.dish_id === item.dish_id
          );
          return dish.prep_minutes;
        })
      ) + 30,
      status_history: [{
        status: "placed",
        timestamp: new Date()
      }]
    });

    await Cart.deleteOne({
      _id: cart._id,
      user_id: user._id
    });

    return {
      order_id: order.order_id,
      restaurant_name: order.restaurant_name,
      items: order.items,
      subtotal: order.subtotal,
      delivery_fee: order.delivery_fee,
      total_amount: order.total_amount,
      delivery_address: order.delivery_address,
      status: order.status,
      estimated_delivery_minutes: order.estimated_delivery_minutes,
      message: "Your order has been placed successfully"
    };
  } catch (error) {
    await OrderConfirmation.updateOne(
      { _id: confirmation._id },
      { $set: { is_used: false } }
    );

    throw error;
  }
};

export { previewOrder, placeOrder };
