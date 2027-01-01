"use client";

import { useEffect, useId, useRef } from "react";
import { useTasks } from "@/hooks/use-tasks";
import { useTaskDetails } from "@/components/task-details/task-details-provider";

export function DeleteTaskDialog() {
  const {
    deletingTaskId,
    closeDeleteConfirmation,
    confirmTaskDeletion,
  } = useTaskDetails();
  const snapshot = useTasks();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const descriptionId = useId();
  const task =
    snapshot.status === "ready" && deletingTaskId
      ? snapshot.tasks.find((item) => item.id === deletingTaskId)
      : undefined;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (deletingTaskId && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!deletingTaskId && dialog.open) {
      dialog.close();
    }
  }, [deletingTaskId]);

  return (
    <dialog
      id="delete-task-dialog"
      ref={dialogRef}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        closeDeleteConfirmation();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-surface p-0 text-foreground shadow-overlay backdrop:bg-ink/40"
    >
      <div className="p-6">
        <div className="border-l-4 border-highlight pl-4">
          <h2 id={headingId} className="font-display text-xl font-semibold">
            Delete this task?
          </h2>
          <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">
            {task
              ? `“${task.title}” will be removed from your planner. This can't be undone.`
              : "This task will be removed from your planner. This can't be undone."}
          </p>
        </div>
        <footer className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={closeDeleteConfirmation}
            className="min-h-11 rounded-md border border-border px-4 py-2 font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmTaskDeletion}
            className="min-h-11 rounded-md bg-danger px-4 py-2 font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Delete task
          </button>
        </footer>
      </div>
    </dialog>
  );
}
