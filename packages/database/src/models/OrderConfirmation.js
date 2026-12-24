
import mongoose from "mongoose";

const orderConfirmationSchema = new mongoose.Schema(
  {
    confirmation_id: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    cart_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cart",
      required: true
    },
    restaurant_id: {
      type: String,
      required: true
    },
    items: [
      {
        dish_id: {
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
        }
      }
    ],
    total_amount: {
      type: Number,
      required: true,
      min: 0
    },
    delivery_address: { 
      type: String, 
      required: true 
    },
    expires_at: {
      type: Date,
      required: true,
      index: true
    },
    is_used: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

const OrderConfirmation = mongoose.model(
  "OrderConfirmation",
  orderConfirmationSchema
);

export default OrderConfirmation;
