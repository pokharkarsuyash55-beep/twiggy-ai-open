import Order from "../../../../packages/database/src/models/Order.js";

const statusFlow = [
  "placed",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered"
];

const updateOrderStatus = async (orderId) => {
  if (!orderId || typeof orderId !== "string") {
    throw new Error("Valid order ID is required");
  }

  const order = await Order.findOne({
    order_id: orderId
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status === "cancelled") {
    throw new Error("Cancelled orders cannot be updated");
  }

  if (order.status === "delivered") {
    throw new Error("Order is already delivered");
  }

  const currentIndex = statusFlow.indexOf(order.status);

  if (currentIndex === -1) {
    throw new Error("Current order status is invalid");
  }

  const nextStatus = statusFlow[currentIndex + 1];

  order.status = nextStatus;

  order.status_history.push({
    status: nextStatus,
    timestamp: new Date()
  });

  await order.save();

  return {
    order_id: order.order_id,
    previous_status: statusFlow[currentIndex],
    current_status: order.status,
    status_history: order.status_history
  };
};

export default updateOrderStatus;