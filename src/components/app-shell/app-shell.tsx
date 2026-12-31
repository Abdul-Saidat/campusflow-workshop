import type { ReactNode } from "react";
import {
  MobileAddTaskButton,
  MobileBottomNavigation,
  MobileTopBar,
  Sidebar,
} from "@/components/app-shell/sidebar";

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
      <div className="flex min-h-full flex-1 flex-col md:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopBar />
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16 pb-[calc(10rem+env(safe-area-inset-bottom))] md:pb-16"
          >
            {children}
          </main>
        </div>
        <MobileBottomNavigation />
        <MobileAddTaskButton />
      </div>
    </>
  );
}
