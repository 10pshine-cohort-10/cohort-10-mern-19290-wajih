import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import { User, AuthResponse } from "../types";
import { apiClient, setUnauthorizedHandler } from "../api/client";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionGeneration: number;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessionGeneration, setSessionGeneration] = useState<number>(Date.now());

  const logout = (): void => {
    setToken(null);
    setUser(null);
    setSessionGeneration(Date.now());
    localStorage.removeItem("notes_auth_token");
    localStorage.removeItem("notes_auth_user");
  };

  useEffect(() => {
    // Register 401 unauthorized handler from apiClient
    setUnauthorizedHandler(logout);

    const initializeAuth = async (): Promise<void> => {
      try {
        const storedToken = localStorage.getItem("notes_auth_token");
        const storedUser = localStorage.getItem("notes_auth_user");

        if (storedToken && storedUser) {
          let parsedUser: User;
          try {
            parsedUser = JSON.parse(storedUser) as User;
          } catch {
            logout();
            return;
          }

          setToken(storedToken);
          setUser(parsedUser);

          // Validate token with backend /api/auth/me
          try {
            const res = await apiClient.get("/auth/me");
            if (res.data?.user) {
              setUser(res.data.user);
              localStorage.setItem("notes_auth_user", JSON.stringify(res.data.user));
            }
          } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
              logout();
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Cross-tab authentication synchronization:
    // Reset view state and reload on storage transition so no stale drafts/notes leak across accounts
    const handleStorageChange = (e: StorageEvent): void => {
      if (e.key === "notes_auth_token" || e.key === "notes_auth_user") {
        setSessionGeneration(Date.now());
        if (!localStorage.getItem("notes_auth_token")) {
          logout();
        } else if (typeof window !== "undefined" && typeof window.location?.reload === "function") {
          window.location.reload();
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      setUnauthorizedHandler(null);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/login", { email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setToken(receivedToken);
    setUser(receivedUser);
    setSessionGeneration(Date.now());
    localStorage.setItem("notes_auth_token", receivedToken);
    localStorage.setItem("notes_auth_user", JSON.stringify(receivedUser));
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/register", { name, email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setToken(receivedToken);
    setUser(receivedUser);
    setSessionGeneration(Date.now());
    localStorage.setItem("notes_auth_token", receivedToken);
    localStorage.setItem("notes_auth_user", JSON.stringify(receivedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        sessionGeneration,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
