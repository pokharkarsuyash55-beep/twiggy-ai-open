export const getProfile = async (req, res) => {
  try {
    const user = req.user;

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        diet: user.diet,
        allergens: user.allergens,
        city: user.city,
        address: user.address,
        latitude: user.latitude,
        longitude: user.longitude,
        default_budget: user.default_budget
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve profile"
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      name,
      diet,
      allergens,
      city,
      address,
      latitude,
      longitude,
      default_budget
    } = req.body;

    const user = req.user;

    const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

    if (diet !== undefined && !allowedDiets.includes(diet)) {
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

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty"
        });
      }
      user.name = name.trim();
    }

    if (city !== undefined) {
      if (typeof city !== "string" || !city.trim()) {
        return res.status(400).json({
          success: false,
          message: "City cannot be empty"
        });
      }
      user.city = city.trim();
    }

    if (address !== undefined) {
      if (typeof address !== "string") {
        return res.status(400).json({
          success: false,
          message: "Address must be a string"
        });
      }
      user.address = address.trim();
    }

    if (latitude !== undefined) {
      if (typeof latitude !== "number" || latitude < -90 || latitude > 90) {
        return res.status(400).json({
          success: false,
          message: "Invalid latitude"
        });
      }
      user.latitude = latitude;
    }

    if (longitude !== undefined) {
      if (typeof longitude !== "number" || longitude < -180 || longitude > 180) {
        return res.status(400).json({
          success: false,
          message: "Invalid longitude"
        });
      }
      user.longitude = longitude;
    }

    if (default_budget !== undefined) {
      if (typeof default_budget !== "number" || default_budget < 1) {
        return res.status(400).json({
          success: false,
          message: "Budget must be a positive number"
        });
      }
      user.default_budget = default_budget;
    }

    if (diet !== undefined) user.diet = diet;
    if (allergens !== undefined) user.allergens = allergens;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        diet: user.diet,
        allergens: user.allergens,
        city: user.city,
        address: user.address,
        latitude: user.latitude,
        longitude: user.longitude,
        default_budget: user.default_budget
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};
