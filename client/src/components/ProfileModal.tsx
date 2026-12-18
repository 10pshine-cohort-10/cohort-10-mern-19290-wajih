import React from "react";
import { useAuth } from "../context/AuthContext";
import { X, User, Mail, Calendar, ShieldCheck, LogOut } from "lucide-react";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteCount: number;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  noteCount
}) => {
  const { user, logout } = useAuth();

  if (!isOpen || !user) return null;

  const joinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      })
    : "Recently";

  const handleLogout = (): void => {
    logout();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">User Profile</h2>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close profile">
            <X size={20} />
          </button>
        </div>

        <div className="profile-content">
          <div className="profile-avatar">
            <span className="avatar-initials">
              {user.name.slice(0, 2).toUpperCase()}
            </span>
          </div>

          <div className="profile-details">
            <div className="profile-row">
              <User size={18} className="profile-icon" />
              <div className="profile-field">
                <span className="profile-label">Full Name</span>
                <span className="profile-value">{user.name}</span>
              </div>
            </div>

            <div className="profile-row">
              <Mail size={18} className="profile-icon" />
              <div className="profile-field">
                <span className="profile-label">Email Address</span>
                <span className="profile-value">{user.email}</span>
              </div>
            </div>

            <div className="profile-row">
              <Calendar size={18} className="profile-icon" />
              <div className="profile-field">
                <span className="profile-label">Member Since</span>
                <span className="profile-value">{joinDate}</span>
              </div>
            </div>

            <div className="profile-row">
              <ShieldCheck size={18} className="profile-icon" />
              <div className="profile-field">
                <span className="profile-label">Total Notes Created</span>
                <span className="profile-value">{noteCount}</span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="btn btn-danger w-full"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Log Out of Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
