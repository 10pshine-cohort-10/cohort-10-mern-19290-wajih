import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Note } from "../types";
import { apiClient } from "../api/client";
import { Navbar } from "../components/Navbar";
import { NoteCard } from "../components/NoteCard";
import { NoteModal } from "../components/NoteModal";
import { ProfileModal } from "../components/ProfileModal";
import { Search, Plus, Filter, FileText, Loader2, RefreshCw } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchNotes = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const params: Record<string, string> = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedTag !== "all") params.tag = selectedTag;

      const res = await apiClient.get<{ notes: Note[] }>("/notes", { params });
      setNotes(res.data.notes || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load notes. Please refresh.");
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedTag]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    notes.forEach((note) => {
      note.tags?.forEach((t) => tagSet.add(t));
    });
    return Array.from(tagSet);
  }, [notes]);

  const handleCreateOpen = (): void => {
    setEditingNote(null);
    setIsEditorOpen(true);
  };

  const handleEditOpen = (note: Note): void => {
    setEditingNote(note);
    setIsEditorOpen(true);
  };

  const handleSaveNote = async (noteData: {
    title: string;
    content: string;
    tags: string[];
    isPinned: boolean;
  }): Promise<void> => {
    if (editingNote) {
      // Update note
      await apiClient.put(`/notes/${editingNote._id}`, noteData);
    } else {
      // Create new note
      await apiClient.post("/notes", noteData);
    }
    await fetchNotes();
  };

  const handleDeleteNote = async (id: string): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      try {
        await apiClient.delete(`/notes/${id}`);
        setNotes((prev) => prev.filter((n) => n._id !== id));
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete note.");
      }
    }
  };

  const handleTogglePin = async (note: Note): Promise<void> => {
    try {
      const updated = !note.isPinned;
      await apiClient.put(`/notes/${note._id}`, { isPinned: updated });
      setNotes((prev) =>
        prev.map((n) => (n._id === note._id ? { ...n, isPinned: updated } : n))
      );
    } catch (err: any) {
      alert("Failed to update pin status.");
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar
        onOpenCreateNote={handleCreateOpen}
        onOpenProfile={() => setIsProfileOpen(true)}
        noteCount={notes.length}
      />

      <main className="dashboard-main">
        <div className="dashboard-controls">
          <div className="search-bar">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search notes by title or content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearchQuery("")}
              >
                &times;
              </button>
            )}
          </div>

          <div className="filter-bar">
            <Filter size={16} className="filter-icon" />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="tag-select"
            >
              <option value="all">All Tags ({notes.length})</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  #{tag}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-outline btn-icon"
              onClick={fetchNotes}
              title="Refresh notes"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-error">
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="loading-state">
            <Loader2 size={32} className="spin-icon" />
            <p>Loading your notes...</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FileText size={48} />
            </div>
            <h3>No Notes Found</h3>
            <p>
              {searchQuery || selectedTag !== "all"
                ? "No notes matched your search query or tag filter."
                : "You don't have any notes yet. Create your first note now!"}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleCreateOpen}
            >
              <Plus size={16} />
              <span>Create First Note</span>
            </button>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onEdit={handleEditOpen}
                onDelete={handleDeleteNote}
                onTogglePin={handleTogglePin}
              />
            ))}
          </div>
        )}
      </main>

      <NoteModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveNote}
        initialNote={editingNote}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        noteCount={notes.length}
      />
    </div>
  );
};
