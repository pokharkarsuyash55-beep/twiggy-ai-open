import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  createOrderPreview,
  confirmAndPlaceOrder,
  getOrderTracking
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/preview", authMiddleware, createOrderPreview);
router.post("/place", authMiddleware, confirmAndPlaceOrder);
router.get("/track/:orderId", authMiddleware, getOrderTracking);

export default router;