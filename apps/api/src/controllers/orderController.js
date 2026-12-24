import { previewOrder } from "../services/orderService.js";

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
