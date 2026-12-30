"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

import { THEME_COLORS, THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

const SYSTEM_DARK_QUERY = "(prefers-color-scheme: dark)";

function isTheme(value: string | null): value is Theme {
  return value === "dark" || value === "light";
}

/** The page's `data-theme` is the current theme, so every toggle reads it from there. */
function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    // Storage can be blocked. The system setting still applies.
    return null;
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = THEME_COLORS[theme];
  });
}

export function ThemeToggle({ className, showLabel }: { className?: string; showLabel?: boolean }) {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light");

  // Follows other tabs, and the system setting until the reader picks a theme.
  useEffect(() => {
    const systemDark = window.matchMedia(SYSTEM_DARK_QUERY);
    const sync = () => applyTheme(readStoredTheme() ?? (systemDark.matches ? "dark" : "light"));
    const syncStorage = ({ key }: StorageEvent) => {
      if (key === THEME_STORAGE_KEY || key === null) sync();
    };
    const syncSystem = () => {
      if (!readStoredTheme()) sync();
    };
    window.addEventListener("storage", syncStorage);
    systemDark.addEventListener("change", syncSystem);
    return () => {
      window.removeEventListener("storage", syncStorage);
      systemDark.removeEventListener("change", syncSystem);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = getTheme() === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Storage can be blocked. The choice then lasts until the page reloads.
    }
  };

  const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      aria-label={label}
      className={className}
      onClick={toggleTheme}
      type="button"
    >
      {theme === "dark" ? <Sun aria-hidden="true" size={18} /> : <Moon aria-hidden="true" size={18} />}
      {showLabel ? label : null}
    </button>
  );
}
