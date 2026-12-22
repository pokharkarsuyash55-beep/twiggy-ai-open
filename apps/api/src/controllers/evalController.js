import jwt from "jsonwebtoken";
import User from "../../../../packages/database/src/models/User.js";

export const generateEvalToken = async (req, res) => {
  try {
    const { diet, allergens, city, budget } = req.body;

    const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (!diet || !allowedDiets.includes(diet)) {
      return res.status(400).json({
        success: false,
        message: "A valid diet is required"
      });
    }

    if (!Array.isArray(allergens)) {
      return res.status(400).json({
        success: false,
        message: "Allergens must be an array"
      });
    }

    if (!city || typeof city !== "string" || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: "City is required"
      });
    }

    if (typeof budget !== "number" || !Number.isFinite(budget) || budget < 1) {
      return res.status(400).json({
        success: false,
        message: "Budget must be a positive number"
      });
    }

    const user = await User.create({
      name: "Evaluation User",
      diet,
      allergens,
      city: city.trim(),
      default_budget: budget
    });

    const token = jwt.sign(
      {
        userId: user._id.toString()
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    return res.status(201).json({
      token
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Evaluation token generation failed"
    });
  }
};
