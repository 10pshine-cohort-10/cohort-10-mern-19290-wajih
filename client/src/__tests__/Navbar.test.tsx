import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Navbar } from "../components/Navbar";
import { AuthProvider } from "../context/AuthContext";

describe("Navbar Component", () => {
  const mockOnOpenCreateNote = jest.fn();
  const mockOnOpenProfile = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders brand title and note count correctly", () => {
    render(
      <AuthProvider>
        <Navbar
          onOpenCreateNote={mockOnOpenCreateNote}
          onOpenProfile={mockOnOpenProfile}
          noteCount={5}
        />
      </AuthProvider>
    );

    expect(screen.getByText("NotesHub")).toBeInTheDocument();
    expect(screen.getByText("5 notes")).toBeInTheDocument();
  });

  it("renders singular note count correctly", () => {
    render(
      <AuthProvider>
        <Navbar
          onOpenCreateNote={mockOnOpenCreateNote}
          onOpenProfile={mockOnOpenProfile}
          noteCount={1}
        />
      </AuthProvider>
    );

    expect(screen.getByText("1 note")).toBeInTheDocument();
  });

  it("triggers onOpenCreateNote callback when New Note button is clicked", () => {
    render(
      <AuthProvider>
        <Navbar
          onOpenCreateNote={mockOnOpenCreateNote}
          onOpenProfile={mockOnOpenProfile}
          noteCount={0}
        />
      </AuthProvider>
    );

    const newNoteBtn = screen.getByText("New Note");
    fireEvent.click(newNoteBtn);

    expect(mockOnOpenCreateNote).toHaveBeenCalledTimes(1);
  });

  it("triggers onOpenProfile callback when Profile button is clicked", () => {
    render(
      <AuthProvider>
        <Navbar
          onOpenCreateNote={mockOnOpenCreateNote}
          onOpenProfile={mockOnOpenProfile}
          noteCount={0}
        />
      </AuthProvider>
    );

    const profileBtn = screen.getByTitle("User Profile");
    fireEvent.click(profileBtn);

    expect(mockOnOpenProfile).toHaveBeenCalledTimes(1);
  });
});
