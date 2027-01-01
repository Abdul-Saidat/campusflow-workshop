"use client";

import { useId } from "react";
import { useThemePreference } from "@/hooks/use-theme-preference";
import type { ThemePreference } from "@/lib/theme-store";

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export function ThemeSettings() {
  const { preference, setPreference } = useThemePreference();
  const groupName = useId();

  return (
    <section
      aria-labelledby="appearance-heading"
      className="max-w-prose space-y-4 rounded-lg border border-border bg-surface p-4"
    >
      <div className="space-y-1">
        <h2 id="appearance-heading" className="text-xl font-semibold">
          Appearance
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose how CampusFlow looks on this device.
        </p>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Theme</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {themeOptions.map(({ value, label }) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border px-3 text-sm hover:bg-surface-muted"
            >
              <input
                type="radio"
                name={groupName}
                value={value}
                checked={preference === value}
                onChange={() => setPreference(value)}
                className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
