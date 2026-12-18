import axios, { AxiosInstance } from "axios";
import { User } from "../types";

const API_BASE_URL = "/api";
export const AUTH_STORAGE_KEY = "notes_auth_session";

export interface StoredSession {
  token: string;
  user: User;
}

export const getStoredSession = (): StoredSession | null => {
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (typeof parsed.token === "string" && parsed.token && parsed.user) {
      return { token: parsed.token, user: parsed.user };
    }
    return null;
  } catch {
    return null;
  }
};

export const setStoredSession = (session: StoredSession): void => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
};

export const clearStoredSession = (): void => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const extractApiErrorMessage = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (typeof data?.message === "string" && data.message) {
      return data.message;
    }
  }
  return fallback;
};

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

let onUnauthorized: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null): void => {
  onUnauthorized = handler;
};

// Attach Bearer token to outgoing requests
apiClient.interceptors.request.use(
  (config) => {
    const session = getStoredSession();
    if (session?.token && config.headers) {
      config.headers.Authorization = `Bearer ${session.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Global response interceptor for 401 unauthorized (fenced to the failing credential)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentSession = getStoredSession();
      const requestAuthHeader = error.config?.headers?.Authorization;
      if (currentSession && requestAuthHeader === `Bearer ${currentSession.token}`) {
        clearStoredSession();
        onUnauthorized?.();
      }
    }
    return Promise.reject(error);
  }
);
