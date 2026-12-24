import Order from "../../../../packages/database/src/models/Order.js";

const trackOrder = async (orderId, user) => {
  if (!orderId || typeof orderId !== "string") {
    throw new Error("Valid order ID is required");
  }

  const order = await Order.findOne({
    order_id: orderId,
    user_id: user._id
  }).lean();

  if (!order) {
    throw new Error("Order not found");
  }

  return {
    order_id: order.order_id,
    restaurant_name: order.restaurant_name,
    items: order.items,
    total_amount: order.total_amount,
    delivery_address: order.delivery_address,
    status: order.status,
    estimated_delivery_minutes: order.estimated_delivery_minutes,
    status_history: order.status_history,
    created_at: order.createdAt
  };
};

export default trackOrder;