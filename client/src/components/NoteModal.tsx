import React, { useState, useEffect } from "react";
import { Note } from "../types";
import { RichTextEditor } from "./RichTextEditor";
import { extractApiErrorMessage } from "../api/client";
import { X, Pin, Tag, Save } from "lucide-react";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (noteData: {
    title: string;
    content: string;
    tags: string[];
    isPinned: boolean;
  }) => Promise<void>;
  initialNote?: Note | null;
}

export const NoteModal: React.FC<NoteModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialNote
}) => {
  const [title, setTitle] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [tagInput, setTagInput] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialNote) {
      setTitle(initialNote.title);
      setContent(initialNote.content);
      setTags(initialNote.tags || []);
      setIsPinned(initialNote.isPinned || false);
    } else {
      setTitle("");
      setContent("");
      setTags([]);
      setIsPinned(false);
    }
    setTagInput("");
    setError(null);
  }, [initialNote, isOpen]);

  if (!isOpen) return null;

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const trimmed = tagInput.trim().replace(/^#/, "");
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed]);
        setTagInput("");
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string): void => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Note title is required.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const pending = tagInput.trim().replace(/^#/, "");
      const finalTags = pending && !tags.includes(pending) ? [...tags, pending] : tags;
      await onSave({
        title: title.trim(),
        content,
        tags: finalTags,
        isPinned
      });
      onClose();
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, "Failed to save note. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container note-editor-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {initialNote ? "Edit Note" : "Create New Note"}
          </h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close editor">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="note-editor-form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group title-group">
            <input
              type="text"
              className="form-input note-title-input"
              placeholder="Note Title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              className={`pin-toggle ${isPinned ? "active" : ""}`}
              onClick={() => setIsPinned(!isPinned)}
              title={isPinned ? "Unpin note" : "Pin note to top"}
            >
              <Pin size={18} />
              <span>{isPinned ? "Pinned" : "Pin"}</span>
            </button>
          </div>

          <div className="form-group">
            <RichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Start typing your thoughts, ideas, or meeting notes..."
            />
          </div>

          <div className="form-group tag-input-group">
            <div className="tag-input-header">
              <Tag size={14} />
              <span>Tags (Press Enter or comma to add):</span>
            </div>
            <div className="tags-wrapper">
              {tags.map((t) => (
                <span key={t} className="note-tag removable">
                  {t}
                  <button type="button" onClick={() => handleRemoveTag(t)}>
                    &times;
                  </button>
                </span>
              ))}
              <input
                type="text"
                className="tag-inline-input"
                placeholder={tags.length === 0 ? "e.g. work, ideas..." : "Add more..."}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Save size={16} />
              <span>{isSubmitting ? "Saving..." : "Save Note"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
