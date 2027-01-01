"use client";

import {
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useId, useRef, useState } from "react";
import { useThemePreference } from "@/hooks/use-theme-preference";
import type { ThemePreference } from "@/lib/theme-store";
import { cn } from "@/lib/utils";

const themeOptions: {
  value: ThemePreference;
  label: string;
  icon: typeof SunIcon;
}[] = [
  { value: "system", label: "System", icon: ComputerDesktopIcon },
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
];

export function ThemeMenu({
  placement,
  sidebarExpanded = true,
}: {
  placement: "sidebar" | "topbar";
  sidebarExpanded?: boolean;
}) {
  const { preference, setPreference } = useThemePreference();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const groupName = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const currentOption =
    themeOptions.find((option) => option.value === preference) ??
    themeOptions[0];
  const CurrentIcon = currentOption.icon;

  useEffect(() => {
    if (!open) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative",
        placement === "sidebar" && "lg:w-full",
      )}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Choose theme. Current theme: ${currentOption.label}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          placement === "sidebar" &&
            (sidebarExpanded
              ? "lg:w-full lg:justify-start lg:px-3"
              : "lg:w-11 lg:justify-center lg:px-0"),
        )}
      >
        <CurrentIcon aria-hidden="true" className="size-6 shrink-0" />
        {placement === "sidebar" ? (
          <span
            className={cn(
              "sr-only",
              sidebarExpanded && "lg:not-sr-only lg:ml-3",
            )}
          >
            Theme
          </span>
        ) : null}
      </button>

      <div
        id={menuId}
        hidden={!open}
        className={cn(
          "absolute z-50 w-48 rounded-lg border border-border bg-surface p-2 text-foreground shadow-overlay",
          placement === "sidebar"
            ? "bottom-0 left-full ml-2"
            : "top-full right-0 mt-2",
        )}
      >
        <fieldset>
          <legend className="px-2 py-1 text-sm font-semibold">Theme</legend>
          <div className="space-y-1">
            {themeOptions.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 text-sm hover:bg-surface-muted"
              >
                <input
                  type="radio"
                  name={groupName}
                  value={value}
                  checked={preference === value}
                  onChange={() => {
                    setPreference(value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                />
                <Icon
                  aria-hidden="true"
                  className="size-5 text-muted-foreground"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
