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

router.post("/preview", authMiddleware, createOrderPreview);
router.post("/place", authMiddleware, confirmAndPlaceOrder);
router.get("/track/:orderId", authMiddleware, getOrderTracking);
router.patch("/cancel/:orderId", authMiddleware, cancelCustomerOrder);

if (process.env.NODE_ENV === "development") {
  router.patch("/simulate/:orderId", authMiddleware, simulateOrderStatus);
}

export default router;