import mongoose from "mongoose";
import dns from "node:dns";

dns.setServers(["1.1.1.1", "1.0.0.1"]);

const connectDatabase = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 15000
    });

    console.log("MongoDB connected successfully");
    console.log(`Database: ${mongoose.connection.name}`);
    console.log(`Host: ${mongoose.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDatabase;
