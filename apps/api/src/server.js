import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDatabase from "../../../packages/database/src/connection.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Twiggy Genie API"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Twiggy Genie API is running"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Twiggy Genie API running on port ${PORT}`);
  });
};

startServer();
