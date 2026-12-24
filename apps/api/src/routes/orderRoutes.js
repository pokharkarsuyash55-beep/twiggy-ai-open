import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { createOrderPreview } from "../controllers/orderController.js";

const router = express.Router();

router.post("/preview", authMiddleware, createOrderPreview);

export default router;
