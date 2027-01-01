import type { ReactNode } from "react";
import {
  MobileAddTaskButton,
  MobileBottomNavigation,
  MobileTopBar,
  Sidebar,
} from "@/components/app-shell/sidebar";
import { TaskPersistenceBanner } from "@/components/app-shell/task-persistence-banner";
import { AddTaskDialog } from "@/components/tasks/add-task-dialog";
import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { TaskDetailsPanel } from "@/components/task-details/task-details-panel";
import {
  TaskDetailsMain,
  TaskDetailsProvider,
} from "@/components/task-details/task-details-provider";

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
      <TaskDetailsProvider>
        <div className="flex min-h-full flex-1 flex-col md:flex-row">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <MobileTopBar />
            <TaskDetailsMain>
              <TaskPersistenceBanner />
              {children}
            </TaskDetailsMain>
          </div>
          <MobileBottomNavigation />
          <MobileAddTaskButton />
        </div>
        <TaskDetailsPanel />
        <AddTaskDialog />
        <DeleteTaskDialog />
      </TaskDetailsProvider>
    </>
  );
}
