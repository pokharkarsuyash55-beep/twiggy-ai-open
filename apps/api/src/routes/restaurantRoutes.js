import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getRestaurants } from "../controllers/restaurantController.js";

const router = express.Router();

router.get("/", authMiddleware, getRestaurants);

export default router;