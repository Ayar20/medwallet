"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem("medwallet-theme", theme);
  } catch (error) {
    console.error("Unable to save the selected theme.", error);
  }
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const syncTheme = () => {
      setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "medwallet-theme" || (event.newValue !== "light" && event.newValue !== "dark")) return;
      document.documentElement.dataset.theme = event.newValue;
      document.documentElement.classList.toggle("dark", event.newValue === "dark");
      syncTheme();
    };

    syncTheme();
    window.addEventListener("medwallet-theme-change", syncTheme);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("medwallet-theme-change", syncTheme);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const nextTheme = theme === "light" ? "dark" : "light";
  const Icon = theme === "light" ? Moon : Sun;

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(nextTheme);
        setTheme(nextTheme);
        window.dispatchEvent(new Event("medwallet-theme-change"));
      }}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "light"}
      title={`Switch to ${nextTheme} mode`}
      className="inline-flex min-h-tap items-center justify-center gap-2 rounded-lg border border-black-border bg-black-elevated px-3 text-xs font-semibold text-white-muted transition-colors hover:bg-green/10 hover:text-white"
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
      {!compact && <span>{theme === "light" ? "Dark mode" : "Light mode"}</span>}
    </button>
  );
}
