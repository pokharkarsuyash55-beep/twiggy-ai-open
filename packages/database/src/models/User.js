import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: "Twiggy User"
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      select: false
    },
    diet: {
      type: String,
      enum: ["veg", "jain", "eggetarian", "nonveg"],
      default: "veg",
      index: true
    },
    allergens: {
      type: [String],
      default: []
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    address: {
      type: String,
      trim: true,
      default: ""
    },
    latitude: {
      type: Number,
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      min: -180,
      max: 180
    },
    default_budget: {
      type: Number,
      default: 500,
      min: 1
    },
    is_active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

userSchema.index({ city: 1, diet: 1 });

const User = mongoose.model("User", userSchema);

export default User;
