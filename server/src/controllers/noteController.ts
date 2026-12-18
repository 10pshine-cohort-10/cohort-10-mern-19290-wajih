import { Response, NextFunction } from "express";
import { Note } from "../models/Note";
import { AppError } from "../utils/errors";
import { logger } from "../utils/logger";
import { AuthenticatedRequest } from "../middleware/auth";

export const createNote = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { title, content, tags, isPinned } = req.body;
    const userId = req.user?._id;

    if (typeof title !== "string" || title.trim() === "") {
      throw AppError.badRequest("Note title is required.");
    }

    const note = await Note.create({
      title: title.trim(),
      content: content || "",
      tags: Array.isArray(tags) ? tags : [],
      isPinned: Boolean(isPinned),
      user: userId
    });

    logger.info({ noteId: note._id, userId }, "Note created successfully");

    res.status(201).json({
      success: true,
      message: "Note created successfully",
      note
    });
  } catch (error) {
    next(error);
  }
};

export const getNotes = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?._id;
    const { search, tag } = req.query;

    const filter: Record<string, unknown> = { user: userId };

    if (search && typeof search === "string" && search.trim()) {
      const escaped = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const searchRegex = new RegExp(escaped, "i");
      filter.$or = [{ title: searchRegex }, { content: searchRegex }];
    }

    if (tag && typeof tag === "string" && tag.trim()) {
      filter.tags = tag.trim();
    }

    const notes = await Note.find(filter).sort({ isPinned: -1, updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });
  } catch (error) {
    next(error);
  }
};

export const getNoteById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const note = await Note.findOne({ _id: id, user: userId });
    if (!note) {
      throw AppError.notFound("Note not found or you do not have permission to access it.");
    }

    res.status(200).json({
      success: true,
      note
    });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const { title, content, tags, isPinned } = req.body;

    const note = await Note.findOne({ _id: id, user: userId });
    if (!note) {
      throw AppError.notFound("Note not found or you do not have permission to update it.");
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        throw AppError.badRequest("Note title cannot be empty.");
      }
      note.title = title.trim();
    }

    if (content !== undefined) {
      note.content = content;
    }

    if (tags !== undefined && Array.isArray(tags)) {
      note.tags = tags;
    }

    if (isPinned !== undefined) {
      note.isPinned = Boolean(isPinned);
    }

    await note.save();

    logger.info({ noteId: note._id, userId }, "Note updated successfully");

    res.status(200).json({
      success: true,
      message: "Note updated successfully",
      note
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    const note = await Note.findOneAndDelete({ _id: id, user: userId });
    if (!note) {
      throw AppError.notFound("Note not found or you do not have permission to delete it.");
    }

    logger.info({ noteId: id, userId }, "Note deleted successfully");

    res.status(200).json({
      success: true,
      message: "Note deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};
