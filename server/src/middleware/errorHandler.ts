import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import { logger } from "../utils/logger";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Handle Mongoose duplicate key error (E11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `A record with this ${field} already exists.`;
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    const errors = Object.values(err.errors || {}).map((e: any) => e.message);
    message = errors.join(", ") || "Validation failed";
  }

  // Handle CastError (invalid MongoDB ObjectId)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid format for parameter: ${err.path}`;
  }

  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token expired. Please log in again.";
  }

  // Strip sensitive query parameters from log records and messages
  const sanitizedUrl = (req.originalUrl || req.url || "").split("?")[0];
  const safeLogMessage = (message || "").split("?")[0];

  // Log error with Pino
  if (statusCode >= 500) {
    logger.error(
      {
        err,
        url: sanitizedUrl,
        method: req.method,
        ip: req.ip
      },
      `Unhandled Exception: ${safeLogMessage}`
    );
  } else {
    logger.warn(
      {
        statusCode,
        url: sanitizedUrl,
        method: req.method
      },
      `Client Error: ${safeLogMessage}`
    );
  }

  // Sanitize unexpected error messages unless explicitly in development mode
  const isDevelopment = process.env.NODE_ENV === "development";
  const clientMessage =
    !isDevelopment && statusCode >= 500
      ? "An unexpected internal error occurred. Please try again later."
      : message;

  res.status(statusCode).json({
    success: false,
    message: clientMessage,
    ...(isDevelopment && statusCode >= 500 ? { stack: err.stack } : {})
  });
};
