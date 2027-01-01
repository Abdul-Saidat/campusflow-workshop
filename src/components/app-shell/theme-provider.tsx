"use client";

import { useEffect, type ReactNode } from "react";
import {
  applyThemePreference,
  getThemePreferenceSnapshot,
  initializeThemePreference,
} from "@/lib/theme-store";

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    initializeThemePreference();

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystemTheme = () => {
      if (getThemePreferenceSnapshot() === "system") {
        applyThemePreference("system", colorScheme.matches);
      }
    };

    colorScheme.addEventListener("change", syncSystemTheme);
    return () => colorScheme.removeEventListener("change", syncSystemTheme);
  }, []);

  return children;
}
