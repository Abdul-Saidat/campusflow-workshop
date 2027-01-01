import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { AppShell } from "@/components/app-shell/app-shell";
import { ThemeProvider } from "@/components/app-shell/theme-provider";
import { THEME_STORAGE_KEY } from "@/lib/theme-config";
import "./globals.css";

const themeBootstrapScript = `(() => {
  const key = ${JSON.stringify(THEME_STORAGE_KEY)};
  let saved = null;
  try {
    saved = window.localStorage.getItem(key);
  } catch {
    saved = null;
  }
  const preference =
    saved === "light" || saved === "dark" || saved === "system"
      ? saved
      : "system";
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  document.documentElement.dataset.theme = preference;
  document.documentElement.dataset.themeMode =
    preference === "system"
      ? systemPrefersDark
        ? "dark"
        : "light"
      : preference;
})();`;

// Provisional typography (see docs/DESIGN_GUIDELINES.md → Typography research).
const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s · CampusFlow",
    default: "CampusFlow",
  },
  description: "A calm task and schedule companion for students.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bricolage.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col font-sans">
        <Script
          id="theme-preference-bootstrap"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeBootstrapScript }}
        />
        <ThemeProvider>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
