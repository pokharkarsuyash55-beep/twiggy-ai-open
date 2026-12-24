import Cart from "../../../../packages/database/src/models/Cart.js";
import Restaurant from "../../../../packages/database/src/models/Restaurant.js";
import Dish from "../../../../packages/database/src/models/Dish.js";

const isDishAllowed = (dish, user) => {
  if (user.diet === "veg" && dish.veg_type !== "veg") {
    return false;
  }

  if (
    user.diet === "jain" &&
    (dish.veg_type !== "veg" || !dish.jain_friendly)
  ) {
    return false;
  }

  if (
    user.diet === "eggetarian" &&
    !["veg", "egg"].includes(dish.veg_type)
  ) {
    return false;
  }

  const blockedAllergens = (user.allergens || []).map(
    (allergen) => allergen.toLowerCase()
  );

  const dishAllergens = (dish.allergens || []).map(
    (allergen) => allergen.toLowerCase()
  );

  return !dishAllergens.some((allergen) =>
    blockedAllergens.includes(allergen)
  );
};

const addToCart = async (dishId, quantity, user) => {
  if (!dishId || typeof dishId !== "string") {
    throw new Error("Valid dish ID is required");
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    throw new Error("Quantity must be between 1 and 20");
  }

  const dish = await Dish.findOne({ id: dishId }).lean();

  if (!dish) {
    throw new Error("Dish not found");
  }

  if (!isDishAllowed(dish, user)) {
    throw new Error("This dish violates your dietary or allergen restrictions");
  }

  const restaurant = await Restaurant.findOne({
    id: dish.restaurant_id
  }).lean();

  if (!restaurant || !restaurant.is_open) {
    throw new Error("Restaurant is unavailable or closed");
  }

  const maximumBudget = Number(user.default_budget || 500);

  let cart = await Cart.findOne({ user_id: user._id });

  if (cart && cart.restaurant_id !== dish.restaurant_id) {
    throw new Error("Your cart already contains dishes from another restaurant");
  }

  if (!cart) {
    cart = new Cart({
      user_id: user._id,
      restaurant_id: dish.restaurant_id,
      items: [],
      subtotal: 0
    });
  }

  const existingItem = cart.items.find(
    (item) => item.dish_id === dish.id
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      dish_id: dish.id,
      name: dish.name,
      quantity,
      unit_price: dish.price,
      veg_type: dish.veg_type,
      allergens: dish.allergens,
      prep_minutes: dish.prep_minutes
    });
  }

  cart.subtotal = cart.items.reduce(
    (total, item) => total + item.unit_price * item.quantity,
    0
  );

  if (cart.subtotal > maximumBudget) {
    throw new Error(
      `Cart total exceeds your default budget of ₹${maximumBudget}`
    );
  }

  await cart.save();

  return cart;
};

export { addToCart, isDishAllowed };
