
import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    dish_id: {
      type: String,
      required: true
    },
    name: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    unit_price: {
      type: Number,
      required: true,
      min: 0
    },
    veg_type: {
      type: String,
      required: true,
      enum: ["veg", "egg", "nonveg"]
    },
    allergens: {
      type: [String],
      default: []
    },
    prep_minutes: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    restaurant_id: {
      type: String,
      required: true
    },
    items: {
      type: [cartItemSchema],
      default: []
    },
    subtotal: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
