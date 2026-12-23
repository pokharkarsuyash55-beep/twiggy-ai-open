import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getMenu } from "../controllers/menuController.js";

const router = express.Router();

router.get("/:restaurantId", authMiddleware, getMenu);

export default router;
