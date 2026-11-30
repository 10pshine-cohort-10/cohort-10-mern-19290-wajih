import React from "react";
import { useAuth } from "../context/AuthContext";
import { BookOpen, User, LogOut, Plus } from "lucide-react";

interface NavbarProps {
  onOpenCreateNote: () => void;
  onOpenProfile: () => void;
  noteCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCreateNote,
  onOpenProfile,
  noteCount
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <div className="brand-icon">
            <BookOpen size={22} />
          </div>
          <div className="brand-details">
            <span className="brand-title">NotesHub</span>
            <span className="brand-subtitle">{noteCount} {noteCount === 1 ? "note" : "notes"}</span>
          </div>
        </div>

        <div className="navbar-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onOpenCreateNote}
          >
            <Plus size={16} />
            <span>New Note</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenProfile}
            title="User Profile"
          >
            <User size={16} />
            <span>{user?.name || "Profile"}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={logout}
            title="Logout"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
