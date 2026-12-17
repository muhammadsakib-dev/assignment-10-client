"use client";

import { create } from "zustand";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const STORAGE_KEY = "pixelmart-theme";

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "light" || mode === "dark") {
    return mode;
  }
  if (typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return "light";
}

function applyThemeClass(resolved: ResolvedTheme): void {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", resolved === "dark");
  }
}

interface ThemeState {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  initialized: boolean;
  initTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  syncSystemTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "system",
  resolvedTheme: "light",
  initialized: false,

  initTheme: () => {
    if (typeof window === "undefined") return;
    let stored: ThemeMode = "system";
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === "light" || raw === "dark" || raw === "system") {
        stored = raw;
      }
    } catch {
      stored = "system";
    }
    const resolved = resolveTheme(stored);
    applyThemeClass(resolved);
    set({ mode: stored, resolvedTheme: resolved, initialized: true });
  },

  setTheme: (mode: ThemeMode) => {
    const resolved = resolveTheme(mode);
    applyThemeClass(resolved);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage write errors
    }
    set({ mode, resolvedTheme: resolved, initialized: true });
  },

  toggleTheme: () => {
    const next: ResolvedTheme =
      get().resolvedTheme === "dark" ? "light" : "dark";
    get().setTheme(next);
  },

  syncSystemTheme: () => {
    if (get().mode !== "system") return;
    const resolved = resolveTheme("system");
    applyThemeClass(resolved);
    set({ resolvedTheme: resolved });
  },
}));
