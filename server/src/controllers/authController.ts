import { Request, Response, NextFunction } from "express";
import jwt, { SignOptions } from "jsonwebtoken";
import { User } from "../models/User";
import { AppError } from "../utils/errors";
import { logger } from "../utils/logger";
import { AuthenticatedRequest } from "../middleware/auth";
import { getJwtSecret } from "../config/jwt";

const generateToken = (userId: string): string => {
  const secret = getJwtSecret();
  const options: SignOptions = {
    expiresIn: "7d"
  };
  return jwt.sign({ userId }, secret, options);
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || !name || !email || !password) {
      throw AppError.badRequest("Please provide name, email, and password.");
    }

    if (password.length < 6) {
      throw AppError.badRequest("Password must be at least 6 characters long.");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw AppError.conflict("An account with this email already exists.");
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password
    });

    const token = generateToken(user._id.toString());

    logger.info({ userId: user._id, email: user.email }, "User registered successfully");

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      throw AppError.badRequest("Please provide both email and password.");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw AppError.unauthorized("Invalid email or password.");
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn({ email }, "Failed login attempt: invalid credentials");
      throw AppError.unauthorized("Invalid email or password.");
    }

    const token = generateToken(user._id.toString());

    logger.info({ userId: user._id, email: user.email }, "User logged in successfully");

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw AppError.unauthorized("User context not found.");
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        createdAt: req.user.createdAt,
        updatedAt: req.user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};
