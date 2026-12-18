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

  it("strips tab-obfuscated javascript: URLs while preserving safe http/https/mailto links", () => {
    render(
      <RichTextEditor
        value={'<a href="java&#x09;script:alert(1)">Bad</a><a href="https://example.com">Good</a><a href="mailto:test@example.com">Mail</a>'}
        onChange={mockOnChange}
      />
    );

    const editorArea = screen.getByRole("textbox");
    const links = editorArea.querySelectorAll("a");
    expect(links).toHaveLength(3);
    expect(links[0]).not.toHaveAttribute("href");
    expect(links[1]).toHaveAttribute("href", "https://example.com");
    expect(links[2]).toHaveAttribute("href", "mailto:test@example.com");
  });
});
