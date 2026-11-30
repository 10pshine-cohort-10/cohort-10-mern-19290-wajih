import mongoose from "mongoose";
import { logger } from "../utils/logger";

export const connectDB = async (): Promise<typeof mongoose> => {
  const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notes_app";
  try {
    const conn = await mongoose.connect(mongoURI);
    logger.info(`MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    logger.error({ error }, "Failed to connect to MongoDB");
    throw error;
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected successfully");
  } catch (error) {
    logger.error({ error }, "Error while disconnecting from MongoDB");
    throw error;
  }
};
