const calculateOrderPricing = (items, deliveryFee = 0) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart must contain at least one item");
  }

  if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
    throw new Error("Delivery fee must be a valid non-negative number");
  }

  const subtotal = items.reduce((total, item) => {
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      !Number.isFinite(item.unit_price) ||
      item.unit_price < 0
    ) {
      throw new Error("Invalid cart item quantity or price");
    }

    return total + item.unit_price * item.quantity;
  }, 0);

  return {
    subtotal,
    delivery_fee: deliveryFee,
    total_amount: subtotal + deliveryFee
  };
};

export default calculateOrderPricing;
