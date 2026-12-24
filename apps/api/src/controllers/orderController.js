import {
  previewOrder,
  placeOrder
} from "../services/orderService.js";
import trackOrder from "../services/orderTrackingService.js";
import updateOrderStatus from "../services/orderStatusService.js";
import cancelOrder from "../services/orderCancellationService.js";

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

export const getOrderTracking = async (req, res) => {
  try {
    const order = await trackOrder(req.params.orderId, req.user);

    return res.status(200).json({
      success: true,
      message: "Order tracking retrieved successfully",
      order
    });
  } catch (error) {
    const statusCode = error.message === "Order not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};

export const simulateOrderStatus = async (req, res) => {
  try {
    const result = await updateOrderStatus(req.params.orderId);

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      result
    });
  } catch (error) {
    const statusCode = error.message === "Order not found" ? 404 : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};

export const cancelCustomerOrder = async (req, res) => {
  try {
    const result = await cancelOrder(req.params.orderId, req.user);

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      result
    });
  } catch (error) {
    let statusCode = 400;

    if (error.message === "Order not found") {
      statusCode = 404;
    }

    return res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};