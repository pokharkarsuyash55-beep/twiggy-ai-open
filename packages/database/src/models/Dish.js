import mongoose from "mongoose";

const dishSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    restaurant_id: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    veg_type: {
      type: String,
      required: true,
      enum: ["veg", "egg", "nonveg"],
      index: true
    },
    jain_friendly: {
      type: Boolean,
      required: true,
      default: false,
      index: true
    },
    spice_level: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    allergens: {
      type: [String],
      default: []
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    prep_minutes: {
      type: Number,
      required: true,
      min: 0
    },
    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

dishSchema.index({ restaurant_id: 1, veg_type: 1, price: 1 });

const Dish = mongoose.model("Dish", dishSchema);

export default Dish;