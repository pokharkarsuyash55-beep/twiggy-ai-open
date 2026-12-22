
import bcrypt from "bcryptjs";
import User from "../../../../packages/database/src/models/User.js";

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      diet,
      allergens,
      city,
      address,
      default_budget
    } = req.body;

    if (!name || !email || !password || !city) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and city are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (diet && !allowedDiets.includes(diet)) {
      return res.status(400).json({
        success: false,
        message: "Invalid diet preference"
      });
    }

    if (allergens !== undefined && !Array.isArray(allergens)) {
      return res.status(400).json({
        success: false,
        message: "Allergens must be an array"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      diet: diet || "veg",
      allergens: allergens || [],
      city: city.trim(),
      address: address || "",
      default_budget: default_budget ?? 500
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        diet: user.diet,
        allergens: user.allergens,
        city: user.city,
        address: user.address,
        default_budget: user.default_budget
      }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    return res.status(500).json({
      success: false,
      message: "User registration failed"
    });
  }
};
