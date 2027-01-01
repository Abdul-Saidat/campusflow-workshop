import type { Metadata } from "next";
import { TasksPageView } from "@/components/tasks/tasks-page-view";

export const metadata: Metadata = {
  title: "Tasks",
};

export default function TasksPage() {
  return (
    <>
      <h1 className="text-4xl font-semibold">Tasks</h1>
      <p className="max-w-prose text-muted-foreground">
        Take your next steps one at a time and build steady progress.
      </p>
      <TasksPageView />
    </>
  );
}
