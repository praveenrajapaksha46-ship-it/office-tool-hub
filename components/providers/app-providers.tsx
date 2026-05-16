"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ToolDefinition } from "@/lib/types";
import { getLocalValue, setLocalValue } from "@/lib/storage";

type Toast = {
  id: string;
  title: string;
  body?: string;
};

type AppContextValue = {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  recent: string[];
  recordToolUse: (tool: ToolDefinition) => void;
  notify: (title: string, body?: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<"light" | "dark">("light");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    setThemeState(getLocalValue("uot-theme", "light"));
    setFavorites(getLocalValue("uot-favorites", []));
    setRecent(getLocalValue("uot-recent", []));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    setLocalValue("uot-theme", theme);
  }, [theme]);

  useEffect(() => {
    setLocalValue("uot-favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    setLocalValue("uot-recent", recent);
  }, [recent]);

  const notify = useCallback((title: string, body?: string) => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current.slice(-2), { id, title, body }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      setTheme: setThemeState,
      favorites,
      toggleFavorite: (slug) => {
        setFavorites((current) => (current.includes(slug) ? current.filter((item) => item !== slug) : [slug, ...current]));
      },
      recent,
      recordToolUse: (tool) => {
        setRecent((current) => {
          if (current[0] === tool.slug) return current;
          return [tool.slug, ...current.filter((slug) => slug !== tool.slug)].slice(0, 12);
        });
      },
      notify
    }),
    [favorites, notify, recent, theme]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-3">
        {toasts.map((toast) => (
          <div key={toast.id} className="glass-panel rounded-2xl p-4 shadow-glow">
            <p className="font-semibold">{toast.title}</p>
            {toast.body ? <p className="mt-1 text-sm text-muted-foreground">{toast.body}</p> : null}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProviders");
  }
  return context;
}
