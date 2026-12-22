import express from "express";
import { generateEvalToken } from "../controllers/evalController.js";

const router = express.Router();

router.post("/token", generateEvalToken);

export default router;
