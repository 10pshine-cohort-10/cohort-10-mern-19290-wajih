import { Schema, model, Document, Types } from "mongoose";

export interface INote extends Document {
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  user: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
      maxlength: [150, "Title cannot exceed 150 characters"]
    },
    content: {
      type: String,
      default: "",
      trim: true
    },
    tags: {
      type: [String],
      default: []
    },
    isPinned: {
      type: Boolean,
      default: false
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User association is required"],
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index for querying user notes quickly with search
noteSchema.index({ user: 1, createdAt: -1 });

export const Note = model<INote>("Note", noteSchema);
