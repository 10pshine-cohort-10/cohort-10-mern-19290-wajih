import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { NoteCard } from "../components/NoteCard";
import { Note } from "../types";

describe("NoteCard Component", () => {
  const mockNote: Note = {
    _id: "note-123",
    title: "Quarterly Planning",
    content: "<p>Discuss project roadmap and milestones</p>",
    tags: ["work", "planning"],
    isPinned: false,
    user: "user-456",
    createdAt: "2026-01-15T10:00:00.000Z",
    updatedAt: "2026-01-15T10:00:00.000Z"
  };

  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnTogglePin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders note title, snippet text, and tags", () => {
    render(
      <NoteCard
        note={mockNote}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onTogglePin={mockOnTogglePin}
      />
    );

    expect(screen.getByText("Quarterly Planning")).toBeInTheDocument();
    expect(screen.getByText(/Discuss project roadmap/)).toBeInTheDocument();
    expect(screen.getByText("work")).toBeInTheDocument();
    expect(screen.getByText("planning")).toBeInTheDocument();
  });

  it("triggers onEdit callback when edit icon is clicked", () => {
    render(
      <NoteCard
        note={mockNote}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onTogglePin={mockOnTogglePin}
      />
    );

    const editBtn = screen.getByTitle("Edit note");
    fireEvent.click(editBtn);

    expect(mockOnEdit).toHaveBeenCalledWith(mockNote);
  });

  it("triggers onDelete callback with note ID when delete icon is clicked", () => {
    render(
      <NoteCard
        note={mockNote}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onTogglePin={mockOnTogglePin}
      />
    );

    const deleteBtn = screen.getByTitle("Delete note");
    fireEvent.click(deleteBtn);

    expect(mockOnDelete).toHaveBeenCalledWith("note-123");
  });

  it("triggers onTogglePin callback when pin icon is clicked", () => {
    render(
      <NoteCard
        note={mockNote}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        onTogglePin={mockOnTogglePin}
      />
    );

    const pinBtn = screen.getByTitle("Pin note");
    fireEvent.click(pinBtn);

    expect(mockOnTogglePin).toHaveBeenCalledWith(mockNote);
  });
});
