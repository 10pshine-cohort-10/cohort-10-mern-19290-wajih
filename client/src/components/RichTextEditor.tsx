import React, { useRef, useEffect } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Quote,
  Undo,
  Redo
} from "lucide-react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const URL_ATTRS = new Set([
  "href",
  "src",
  "xlink:href",
  "formaction",
  "action",
  "poster",
  "data",
  "cite",
  "background"
]);

const SAFE_URL_SCHEMES = new Set(["http:", "https:", "mailto:", "tel:"]);

const isUnsafeUrl = (rawValue: string): boolean => {
  // Strip ASCII tabs/newlines and leading/trailing control chars & whitespace per WHATWG URL parsing
  const normalized = rawValue
    .replace(/[\t\n\r]/g, "")
    .replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, "")
    .toLowerCase();

  const schemeMatch = normalized.match(/^([a-z][a-z0-9+.-]*:)/);
  if (!schemeMatch) {
    return false;
  }
  return !SAFE_URL_SCHEMES.has(schemeMatch[1]);
};

const sanitizeRichText = (html: string): string => {
  if (!html) return "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  const forbiddenTags = ["script", "iframe", "object", "embed", "link", "style", "form", "input"];
  forbiddenTags.forEach((tag) => {
    const elements = doc.querySelectorAll(tag);
    elements.forEach((el) => el.remove());
  });
  const allElements = doc.querySelectorAll("*");
  allElements.forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const attrName = attr.name.toLowerCase();
      if (attrName.startsWith("on")) {
        el.removeAttribute(attr.name);
        return;
      }
      if (URL_ATTRS.has(attrName) && isUnsafeUrl(attr.value)) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Write your note here..."
}) => {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = sanitizeRichText(value || "");
    }
  }, [value]);

  const exec = (command: string, val: string | undefined = undefined): void => {
    document.execCommand(command, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = (): void => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div className="rich-editor-container">
      <div className="rich-editor-toolbar" role="toolbar" aria-label="Text Formatting">
        <button
          type="button"
          onClick={() => exec("bold")}
          title="Bold (Ctrl+B)"
          className="toolbar-btn"
        >
          <Bold size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("italic")}
          title="Italic (Ctrl+I)"
          className="toolbar-btn"
        >
          <Italic size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("underline")}
          title="Underline (Ctrl+U)"
          className="toolbar-btn"
        >
          <Underline size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("strikeThrough")}
          title="Strikethrough"
          className="toolbar-btn"
        >
          <Strikethrough size={16} />
        </button>
        <div className="toolbar-divider" />
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h1>")}
          title="Heading 1"
          className="toolbar-btn"
        >
          <Heading1 size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<h2>")}
          title="Heading 2"
          className="toolbar-btn"
        >
          <Heading2 size={16} />
        </button>
        <div className="toolbar-divider" />
        <button
          type="button"
          onClick={() => exec("insertUnorderedList")}
          title="Bullet List"
          className="toolbar-btn"
        >
          <List size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("insertOrderedList")}
          title="Numbered List"
          className="toolbar-btn"
        >
          <ListOrdered size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("formatBlock", "<blockquote>")}
          title="Quote"
          className="toolbar-btn"
        >
          <Quote size={16} />
        </button>
        <div className="toolbar-divider" />
        <button
          type="button"
          onClick={() => exec("undo")}
          title="Undo"
          className="toolbar-btn"
        >
          <Undo size={16} />
        </button>
        <button
          type="button"
          onClick={() => exec("redo")}
          title="Redo"
          className="toolbar-btn"
        >
          <Redo size={16} />
        </button>
      </div>

      <div
        ref={editorRef}
        className="rich-editor-content"
        contentEditable
        onInput={handleInput}
        data-placeholder={placeholder}
        role="textbox"
        aria-multiline="true"
      />
    </div>
  );
};
