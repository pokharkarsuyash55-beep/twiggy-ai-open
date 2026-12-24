import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  addCartItem,
  getCart
} from "../controllers/cartController.js";

const router = express.Router();

router.post("/items", authMiddleware, addCartItem);
router.get("/", authMiddleware, getCart);

export default router;
