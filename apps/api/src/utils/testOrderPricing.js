import calculateOrderPricing from "./orderPricing.js";

const items = [
  {
    name: "Pav Bhaji",
    quantity: 2,
    unit_price: 143
  },
  {
    name: "Masala Dosa",
    quantity: 1,
    unit_price: 120
  }
];

const result = calculateOrderPricing(items, 0);

console.log("ORDER PRICING TEST");
console.log("==================");
console.log("Subtotal:", result.subtotal);
console.log("Delivery Fee:", result.delivery_fee);
console.log("Total Amount:", result.total_amount);

if (result.subtotal !== 406) {
  throw new Error("Subtotal calculation failed");
}

if (result.total_amount !== 406) {
  throw new Error("Total amount calculation failed");
}

console.log("Order pricing test successful");
