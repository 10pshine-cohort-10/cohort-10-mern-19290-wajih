import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export interface ErrorWithMetadata extends Error {
  statusCode?: number;
  code?: number;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { message?: string }>;
  path?: string;
}

type ErrorLogger = Pick<typeof logger, "error" | "warn">;

const stripQueryStrings = (value: string): string => {
  return value.replace(/\?[^\s"'`)\]]*/g, "");
};

const sanitizeSingleLine = (value: string): string => {
  return stripQueryStrings(value).replace(/[\r\n]+/g, " ");
};

const sanitizeErrorForLog = (err: ErrorWithMetadata): { name: string; message: string; stack?: string } => {
  return {
    name: err.name || "Error",
    message: sanitizeSingleLine(err.message || "Internal Server Error"),
    ...(err.stack ? { stack: stripQueryStrings(err.stack) } : {})
  };
};

export const createErrorHandler = (log: ErrorLogger = logger) => {
  return (
    err: ErrorWithMetadata,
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
      const errors = Object.values(err.errors || {})
        .map((e) => e.message)
        .filter((m): m is string => Boolean(m));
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

    // Strip sensitive query parameters and newlines from log records and messages
    const sanitizedUrl = sanitizeSingleLine(req.originalUrl || req.url || "");
    const safeMethod = sanitizeSingleLine(req.method || "");
    const safeIp = sanitizeSingleLine(req.ip || "");
    const safeLogMessage = sanitizeSingleLine(message);

    // Log error with Pino
    if (statusCode >= 500) {
      log.error(
        {
          err: sanitizeErrorForLog(err),
          url: sanitizedUrl,
          method: safeMethod,
          ip: safeIp
        },
        `Unhandled Exception: ${safeLogMessage}`
      );
    } else {
      log.warn(
        {
          statusCode,
          url: sanitizedUrl,
          method: safeMethod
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
};

export const errorHandler = createErrorHandler();
