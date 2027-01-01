import type { Metadata } from "next";
import { ThemeSettings } from "@/components/app-shell/theme-settings";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <>
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold">Settings</h1>
        <p className="max-w-prose text-muted-foreground">
          Make CampusFlow feel comfortable for the way you study.
        </p>
      </div>
      <ThemeSettings />
    </>
  );
}
