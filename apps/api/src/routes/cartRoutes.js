import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  addCartItem,
  getCart,
  updateCartItemQuantity,
  deleteCartItem,
  deleteCart
} from "../controllers/cartController.js";

const router = express.Router();

router.post("/items", authMiddleware, addCartItem);
router.get("/", authMiddleware, getCart);
router.put("/items/:dishId", authMiddleware, updateCartItemQuantity);
router.delete("/items/:dishId", authMiddleware, deleteCartItem);
router.delete("/", authMiddleware, deleteCart);

export default router;
