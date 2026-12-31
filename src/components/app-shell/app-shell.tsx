import type { ReactNode } from "react";
import { Sidebar } from "@/components/app-shell/sidebar";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <div className="flex min-h-full flex-1">
        <Sidebar />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16"
        >
          {children}
        </main>
      </div>
    </>
  );
}
