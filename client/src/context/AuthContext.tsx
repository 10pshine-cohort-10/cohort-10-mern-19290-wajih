import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, AuthResponse } from "../types";
import { apiClient } from "../api/client";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const initializeAuth = async (): Promise<void> => {
      try {
        const storedToken = localStorage.getItem("notes_auth_token");
        const storedUser = localStorage.getItem("notes_auth_user");

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Validate token with backend /api/auth/me
          try {
            const res = await apiClient.get("/auth/me");
            if (res.data?.user) {
              setUser(res.data.user);
              localStorage.setItem("notes_auth_user", JSON.stringify(res.data.user));
            }
          } catch {
            logout();
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/login", { email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setToken(receivedToken);
    setUser(receivedUser);
    localStorage.setItem("notes_auth_token", receivedToken);
    localStorage.setItem("notes_auth_user", JSON.stringify(receivedUser));
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/register", { name, email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setToken(receivedToken);
    setUser(receivedUser);
    localStorage.setItem("notes_auth_token", receivedToken);
    localStorage.setItem("notes_auth_user", JSON.stringify(receivedUser));
  };

  const logout = (): void => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("notes_auth_token");
    localStorage.removeItem("notes_auth_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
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
