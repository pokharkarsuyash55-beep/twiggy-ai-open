import Order from "../../../../packages/database/src/models/Order.js";

const cancelOrder = async (orderId, user) => {
  if (!orderId || typeof orderId !== "string") {
    throw new Error("Valid order ID is required");
  }

  const order = await Order.findOne({
    order_id: orderId,
    user_id: user._id
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status === "cancelled") {
    throw new Error("Order is already cancelled");
  }

  if (order.status === "delivered") {
    throw new Error("Delivered orders cannot be cancelled");
  }

  if (!["placed", "confirmed"].includes(order.status)) {
    throw new Error("Order can no longer be cancelled");
  }

  order.status = "cancelled";

  order.status_history.push({
    status: "cancelled",
    timestamp: new Date()
  });

  await order.save();

  return {
    order_id: order.order_id,
    status: order.status,
    status_history: order.status_history,
    message: "Order cancelled successfully"
  };
};

export default cancelOrder;