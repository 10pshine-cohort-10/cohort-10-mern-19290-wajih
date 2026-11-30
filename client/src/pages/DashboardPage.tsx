import React, { useState, useEffect, useCallback, useRef } from "react";
import { Note } from "../types";
import { apiClient } from "../api/client";
import { Navbar } from "../components/Navbar";
import { NoteCard } from "../components/NoteCard";
import { NoteModal } from "../components/NoteModal";
import { ProfileModal } from "../components/ProfileModal";
import { Search, Plus, Filter, FileText, Loader2, RefreshCw } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [totalNotesCount, setTotalNotesCount] = useState<number>(0);
  const [knownTags, setKnownTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [error, setError] = useState<string | null>(null);

  const latestRequestId = useRef<number>(0);

  const fetchNotes = useCallback(async (): Promise<void> => {
    const requestId = ++latestRequestId.current;
    try {
      setIsLoading(true);
      setError(null);
      const params: Record<string, string> = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedTag !== "all") params.tag = selectedTag;

      const res = await apiClient.get<{ notes: Note[] }>("/notes", { params });
      if (requestId !== latestRequestId.current) return;

      const fetchedNotes = res.data.notes || [];
      setNotes(fetchedNotes);

      // If unfiltered, track total notes count
      if (!searchQuery.trim() && selectedTag === "all") {
        setTotalNotesCount(fetchedNotes.length);
      }

      // Preserve tag choices independently of filtered results
      setKnownTags((prev) => {
        const tagSet = new Set(prev);
        fetchedNotes.forEach((n) => n.tags?.forEach((t) => tagSet.add(t)));
        return Array.from(tagSet);
      });
    } catch (err: any) {
      if (requestId !== latestRequestId.current) return;
      setError(err.response?.data?.message || "Failed to load notes. Please refresh.");
    } finally {
      if (requestId === latestRequestId.current) {
        setIsLoading(false);
      }
    }
  }, [searchQuery, selectedTag]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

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
    try {
      if (editingNote) {
        // Update note
        await apiClient.put(`/notes/${editingNote._id}`, noteData);
      } else {
        // Create new note
        await apiClient.post("/notes", noteData);
        setTotalNotesCount((c) => c + 1);
      }
      await fetchNotes();
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteNote = async (id: string): Promise<void> => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      try {
        await apiClient.delete(`/notes/${id}`);
        setNotes((prev) => prev.filter((n) => n._id !== id));
        setTotalNotesCount((c) => Math.max(0, c - 1));
      } catch (err: any) {
        alert(err.response?.data?.message || "Failed to delete note.");
      }
    }
  };

  const handleTogglePin = async (note: Note): Promise<void> => {
    try {
      const updated = !note.isPinned;
      await apiClient.put(`/notes/${note._id}`, { isPinned: updated });
      setNotes((prev) => {
        const updatedList = prev.map((n) => (n._id === note._id ? { ...n, isPinned: updated } : n));
        return [...updatedList].sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
        });
      });
    } catch (err: any) {
      alert("Failed to update pin status.");
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar
        onOpenCreateNote={handleCreateOpen}
        onOpenProfile={() => setIsProfileOpen(true)}
        noteCount={totalNotesCount}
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
              <option value="all">All Tags ({knownTags.length})</option>
              {knownTags.map((tag) => (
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
        noteCount={totalNotesCount}
      />
    </div>
  );
};
