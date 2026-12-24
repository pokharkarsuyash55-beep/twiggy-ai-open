import {
  previewOrder,
  placeOrder
} from "../services/orderService.js";

export const createOrderPreview = async (req, res) => {
  try {
    const preview = await previewOrder(req.user);

    return res.status(200).json({
      success: true,
      message: "Order preview generated successfully",
      preview
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export const confirmAndPlaceOrder = async (req, res) => {
  try {
    const { confirmation_id, additional_confirmation } = req.body;

    const order = await placeOrder(
      confirmation_id,
      req.user,
      additional_confirmation
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
