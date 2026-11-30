import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { requestLogger } from "./middleware/requestLogger";
import { errorHandler } from "./middleware/errorHandler";
import { AppError } from "./utils/errors";
import authRoutes from "./routes/authRoutes";
import noteRoutes from "./routes/noteRoutes";

dotenv.config();

export const createApp = (): Application => {
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*",
      credentials: true
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // HTTP request logging via Pino
  app.use(requestLogger);

  // Health check endpoint
  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/notes", noteRoutes);

  // Handle 404 for unknown endpoints (use req.path to avoid logging query parameters)
  app.use((req: Request, _res: Response, next: NextFunction) => {
    next(AppError.notFound(`Cannot find route: ${req.method} ${req.path}`));
  });

  // Global Exception Handling Middleware
  app.use(errorHandler);

  return app;
};
