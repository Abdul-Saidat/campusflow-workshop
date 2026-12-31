import { createSampleTasks } from "@/lib/sample-data";
import type { Task } from "@/types";

export type TaskStoreSnapshot =
  | { status: "loading" }
  | { status: "ready"; tasks: Task[]; now: Date };

const SERVER_SNAPSHOT: TaskStoreSnapshot = { status: "loading" };

let snapshot: TaskStoreSnapshot = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function initializeInBrowser(): void {
  if (initialized || typeof window === "undefined") {
    return;
  }

  const now = new Date();
  snapshot = {
    status: "ready",
    tasks: createSampleTasks(now),
    now,
  };
  initialized = true;

  for (const listener of listeners) {
    listener();
  }
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  initializeInBrowser();

  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot(): TaskStoreSnapshot {
  return snapshot;
}

export function getServerSnapshot(): TaskStoreSnapshot {
  return SERVER_SNAPSHOT;
}
