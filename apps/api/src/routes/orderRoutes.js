import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createOrderPreview,
  confirmAndPlaceOrder,
  getOrderTracking,
  simulateOrderStatus,
  cancelCustomerOrder
} from "../controllers/orderController.js";

const router = express.Router();

const developmentOnly = (req, res, next) => {
  if (process.env.NODE_ENV !== "development") {
    return res.status(404).json({
      success: false,
      message: "Route not found"
    });
  }

  next();
};

router.post("/preview", authMiddleware, createOrderPreview);
router.post("/place", authMiddleware, confirmAndPlaceOrder);
router.get("/track/:orderId", authMiddleware, getOrderTracking);
router.patch("/cancel/:orderId", authMiddleware, cancelCustomerOrder);
router.patch(
  "/simulate/:orderId",
  developmentOnly,
  authMiddleware,
  simulateOrderStatus
);

export default router;