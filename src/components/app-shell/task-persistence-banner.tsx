"use client";

import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useTasks } from "@/hooks/use-tasks";

const noticeMessages = {
  "invalid-data":
    "Saved tasks could not be read. Sample tasks are shown; saved data will stay untouched until you change a task.",
  unavailable:
    "Browser storage is unavailable. Tasks are available for this session, but changes may not be saved.",
};

export function TaskPersistenceBanner() {
  const snapshot = useTasks();

  if (snapshot.status !== "ready" || !snapshot.persistenceNotice) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="flex items-start gap-3 rounded-md border border-warning bg-surface-muted p-3 text-sm text-foreground"
    >
      <ExclamationTriangleIcon
        aria-hidden="true"
        className="mt-0.5 size-5 shrink-0 text-warning"
      />
      <p>{noticeMessages[snapshot.persistenceNotice]}</p>
    </div>
  );
}
