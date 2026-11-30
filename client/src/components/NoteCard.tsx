import React from "react";
import { Note } from "../types";
import { Pin, Edit3, Trash2, Calendar, Tag } from "lucide-react";

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onTogglePin: (note: Note) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onEdit,
  onDelete,
  onTogglePin
}) => {
  const formattedDate = new Date(note.updatedAt || note.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  // Extract clean text from HTML for preview snippet using safe DOMParser
  const getPlainText = (html: string): string => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  const snippet = getPlainText(note.content).slice(0, 140);

  return (
    <div className={`note-card ${note.isPinned ? "is-pinned" : ""}`}>
      <div className="note-card-header">
        <h3 className="note-card-title">{note.title}</h3>
        <button
          type="button"
          className={`pin-btn ${note.isPinned ? "active" : ""}`}
          onClick={() => onTogglePin(note)}
          title={note.isPinned ? "Unpin note" : "Pin note"}
        >
          <Pin size={16} />
        </button>
      </div>

      <p className="note-card-snippet">
        {snippet || <span className="text-muted">Empty note</span>}
      </p>

      {note.tags && note.tags.length > 0 && (
        <div className="note-card-tags">
          {note.tags.map((tag, idx) => (
            <span key={idx} className="note-tag">
              <Tag size={10} />
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="note-card-footer">
        <span className="note-card-date">
          <Calendar size={12} />
          {formattedDate}
        </span>
        <div className="note-card-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(note)}
            title="Edit note"
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => onDelete(note._id)}
            title="Delete note"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
