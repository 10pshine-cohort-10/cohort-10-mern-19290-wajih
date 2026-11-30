import dotenv from "dotenv";
dotenv.config();

import { createApp } from "./app";
import { connectDB, disconnectDB } from "./config/db";
import { getJwtSecret } from "./config/jwt";
import { logger } from "./utils/logger";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    // Ensure critical environment variables exist before startup
    getJwtSecret();

    await connectDB();

    const app = createApp();

    const server = app.listen(PORT, () => {
      logger.info(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
    });

    const gracefulShutdown = (signal: string): void => {
      logger.info(`Received ${signal}. Gracefully shutting down...`);
      server.close(async () => {
        try {
          await disconnectDB();
          logger.info("Process terminated cleanly.");
          process.exit(0);
        } catch (err) {
          logger.error({ err }, "Error occurred during server shutdown");
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  } catch (error) {
    logger.error({ error }, "Failed to initialize server application");
    process.exit(1);
  }
};

startServer();
