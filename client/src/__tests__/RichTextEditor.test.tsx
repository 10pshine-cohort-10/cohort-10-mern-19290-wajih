import React from "react";
import { render, screen } from "@testing-library/react";
import { RichTextEditor } from "../components/RichTextEditor";

describe("RichTextEditor Component", () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders editor toolbar buttons correctly", () => {
    render(<RichTextEditor value="<p>Test</p>" onChange={mockOnChange} />);

    expect(screen.getByTitle("Bold (Ctrl+B)")).toBeInTheDocument();
    expect(screen.getByTitle("Italic (Ctrl+I)")).toBeInTheDocument();
    expect(screen.getByTitle("Underline (Ctrl+U)")).toBeInTheDocument();
    expect(screen.getByTitle("Heading 1")).toBeInTheDocument();
    expect(screen.getByTitle("Heading 2")).toBeInTheDocument();
    expect(screen.getByTitle("Bullet List")).toBeInTheDocument();
    expect(screen.getByTitle("Numbered List")).toBeInTheDocument();
    expect(screen.getByTitle("Quote")).toBeInTheDocument();
    expect(screen.getByTitle("Undo")).toBeInTheDocument();
    expect(screen.getByTitle("Redo")).toBeInTheDocument();
  });

  it("renders contentEditable area with initial value", () => {
    render(<RichTextEditor value="<p>Hello World</p>" onChange={mockOnChange} />);

    const editorArea = screen.getByRole("textbox");
    expect(editorArea).toHaveAttribute("contenteditable", "true");
    expect(editorArea.innerHTML).toBe("<p>Hello World</p>");
  });
});
