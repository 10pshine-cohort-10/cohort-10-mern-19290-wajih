import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from "react";
import axios from "axios";
import { User, AuthResponse } from "../types";
import {
  apiClient,
  AUTH_STORAGE_KEY,
  getStoredSession,
  setStoredSession,
  clearStoredSession,
  setUnauthorizedHandler
} from "../api/client";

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
  const sessionGenRef = useRef<number>(1);
  const [sessionGeneration, setSessionGeneration] = useState<number>(1);

  const advanceGeneration = useCallback((): number => {
    sessionGenRef.current += 1;
    setSessionGeneration(sessionGenRef.current);
    return sessionGenRef.current;
  }, []);

  const clearStateOnly = useCallback((): void => {
    setToken(null);
    setUser(null);
    advanceGeneration();
  }, [advanceGeneration]);

  const logout = useCallback((): void => {
    clearStoredSession();
    clearStateOnly();
  }, [clearStateOnly]);

  useEffect(() => {
    // Register 401 unauthorized handler from apiClient
    setUnauthorizedHandler(logout);

    const initializeAuth = async (): Promise<void> => {
      try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return;

        const session = getStoredSession();
        if (!session) {
          logout();
          return;
        }

        const initGen = sessionGenRef.current;
        setToken(session.token);
        setUser(session.user);

        // Validate token with backend /api/auth/me
        try {
          const res = await apiClient.get<{ user?: User }>("/auth/me");
          if (sessionGenRef.current !== initGen) return;

          if (res.data?.user) {
            const latestSession = getStoredSession();
            if (!latestSession || latestSession.token !== session.token) return;
            setUser(res.data.user);
            setStoredSession({ token: session.token, user: res.data.user });
          }
        } catch (err: unknown) {
          if (sessionGenRef.current !== initGen) return;
          if (axios.isAxiosError(err) && err.response?.status === 401) {
            logout();
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Cross-tab authentication synchronization using atomic session storage
    const handleStorageChange = (e: StorageEvent): void => {
      if (e.key !== null && e.key !== AUTH_STORAGE_KEY) {
        return;
      }

      // Reconcile against current shared storage so obsolete removal events never erase a newer session
      const currentSession = getStoredSession();
      if (!currentSession) {
        clearStateOnly();
        return;
      }

      advanceGeneration();
      setToken(currentSession.token);
      setUser(currentSession.user);
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      setUnauthorizedHandler(null);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [logout, clearStateOnly, advanceGeneration]);

  const login = async (email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/login", { email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setStoredSession({ token: receivedToken, user: receivedUser });
    setToken(receivedToken);
    setUser(receivedUser);
    advanceGeneration();
  };

  const register = async (name: string, email: string, password: string): Promise<void> => {
    const res = await apiClient.post<AuthResponse>("/auth/register", { name, email, password });
    const { token: receivedToken, user: receivedUser } = res.data;

    setStoredSession({ token: receivedToken, user: receivedUser });
    setToken(receivedToken);
    setUser(receivedUser);
    advanceGeneration();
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
