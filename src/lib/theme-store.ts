import { THEME_STORAGE_KEY } from "@/lib/theme-config";

export type ThemePreference = "system" | "light" | "dark";

const SERVER_THEME_PREFERENCE: ThemePreference = "system";

let themePreference: ThemePreference = SERVER_THEME_PREFERENCE;
let initialized = false;
const listeners = new Set<() => void>();

function isThemePreference(value: string | undefined | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function applyThemePreference(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): void {
  const root = document.documentElement;
  root.dataset.theme = preference;
  root.dataset.themeMode =
    preference === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : preference;
}

export function initializeThemePreference(): void {
  if (initialized || typeof window === "undefined") {
    return;
  }

  const bootstrappedPreference = document.documentElement.dataset.theme;
  let storedPreference: string | null = null;
  try {
    storedPreference = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    storedPreference = null;
  }
  themePreference = isThemePreference(bootstrappedPreference)
    ? bootstrappedPreference
    : isThemePreference(storedPreference)
      ? storedPreference
      : SERVER_THEME_PREFERENCE;
  initialized = true;

  if (!isThemePreference(bootstrappedPreference)) {
    applyThemePreference(
      themePreference,
      window.matchMedia("(prefers-color-scheme: dark)").matches,
    );
  }

  notifyListeners();
}

export function subscribeThemePreference(listener: () => void): () => void {
  listeners.add(listener);
  initializeThemePreference();

  return () => {
    listeners.delete(listener);
  };
}

export function getThemePreferenceSnapshot(): ThemePreference {
  return themePreference;
}

export function getServerThemePreferenceSnapshot(): ThemePreference {
  return SERVER_THEME_PREFERENCE;
}

export function setThemePreference(preference: ThemePreference): void {
  if (typeof window === "undefined") {
    throw new Error("Theme preferences can only be changed in the browser.");
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Keep the selected theme active for this session when storage is unavailable.
  }
  themePreference = preference;
  initialized = true;
  applyThemePreference(
    preference,
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  notifyListeners();
}
