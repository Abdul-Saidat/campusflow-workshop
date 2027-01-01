"use client";

import { useSyncExternalStore } from "react";
import {
  getServerThemePreferenceSnapshot,
  getThemePreferenceSnapshot,
  setThemePreference,
  subscribeThemePreference,
} from "@/lib/theme-store";

export function useThemePreference() {
  const preference = useSyncExternalStore(
    subscribeThemePreference,
    getThemePreferenceSnapshot,
    getServerThemePreferenceSnapshot,
  );

  return { preference, setPreference: setThemePreference };
}
