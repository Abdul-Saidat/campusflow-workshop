import { createSampleTasks } from "@/lib/sample-data";
import type { Task } from "@/types";

export type TaskStoreSnapshot =
  | { status: "loading" }
  | { status: "ready"; tasks: Task[]; now: Date };

const SERVER_SNAPSHOT: TaskStoreSnapshot = { status: "loading" };

let snapshot: TaskStoreSnapshot = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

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

  notifyListeners();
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

export function setTaskDone(id: string, done: boolean): boolean {
  if (snapshot.status !== "ready") {
    throw new Error("Cannot update tasks before the task store is ready.");
  }

  const task = snapshot.tasks.find((item) => item.id === id);

  if (!task) {
    throw new Error(`Cannot update missing task "${id}".`);
  }

  if ((task.completedAt !== null) === done) {
    return false;
  }

  const now = new Date();
  const completedAt = done ? now.toISOString() : null;

  snapshot = {
    ...snapshot,
    now,
    tasks: snapshot.tasks.map((item) =>
      item.id === id ? { ...item, completedAt } : item,
    ),
  };
  notifyListeners();
  return true;
}
