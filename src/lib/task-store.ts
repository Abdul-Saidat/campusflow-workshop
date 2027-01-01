import { createSampleTasks } from "@/lib/sample-data";
import type { Task } from "@/types";

export type TaskPersistenceNotice = "invalid-data" | "unavailable" | null;

export type TaskStoreSnapshot =
  | { status: "loading" }
  | {
      status: "ready";
      tasks: Task[];
      now: Date;
      persistenceNotice: TaskPersistenceNotice;
      keptInPlaceTaskIds: string[];
    };

const SERVER_SNAPSHOT: TaskStoreSnapshot = { status: "loading" };
const STORAGE_KEY = "campusflow:v1";

let snapshot: TaskStoreSnapshot = SERVER_SNAPSHOT;
let initialized = false;
let todayTaskPageActive = false;
const listeners = new Set<() => void>();

type StoredTasks = {
  version: 1;
  tasks: Task[];
};

export type NewTaskInput = Pick<
  Task,
  "title" | "courseId" | "due" | "priority" | "notes"
>;

export type UpdateTaskInput = NewTaskInput;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTimestamp(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isSubtask(value: unknown): value is Task["subtasks"][number] {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.done === "boolean"
  );
}

function isTask(value: unknown): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.title === "string" &&
    (typeof value.courseId === "string" || value.courseId === null) &&
    isTimestamp(value.due) &&
    (value.priority === "low" ||
      value.priority === "medium" ||
      value.priority === "high") &&
    typeof value.notes === "string" &&
    Array.isArray(value.subtasks) &&
    value.subtasks.every(isSubtask) &&
    (value.completedAt === null || isTimestamp(value.completedAt))
  );
}

function isStoredTasks(value: unknown): value is StoredTasks {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.tasks)
  ) {
    return false;
  }

  const taskIds = new Set<string>();

  return value.tasks.every((task) => {
    if (!isTask(task) || taskIds.has(task.id)) {
      return false;
    }

    taskIds.add(task.id);
    return true;
  });
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function persistTasks(tasks: Task[]): boolean {
  try {
    const storedTasks: StoredTasks = { version: 1, tasks };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(storedTasks));
    return true;
  } catch {
    return false;
  }
}

function finishInitialization(
  tasks: Task[],
  now: Date,
  persistenceNotice: TaskPersistenceNotice,
): void {
  snapshot = {
    status: "ready",
    tasks,
    now,
    persistenceNotice,
    keptInPlaceTaskIds: [],
  };
  initialized = true;
  notifyListeners();
}

function initializeInBrowser(): void {
  if (initialized || typeof window === "undefined") {
    return;
  }

  const now = new Date();
  let serialized: string | null;

  try {
    serialized = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    finishInitialization(createSampleTasks(now), now, "unavailable");
    return;
  }

  if (serialized === null) {
    const tasks = createSampleTasks(now);
    finishInitialization(
      tasks,
      now,
      persistTasks(tasks) ? null : "unavailable",
    );
    return;
  }

  let storedValue: unknown;

  try {
    storedValue = JSON.parse(serialized);
  } catch {
    finishInitialization(createSampleTasks(now), now, "invalid-data");
    return;
  }

  if (!isStoredTasks(storedValue)) {
    finishInitialization(createSampleTasks(now), now, "invalid-data");
    return;
  }

  finishInitialization(storedValue.tasks, now, null);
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

export function setTodayTaskPageActive(active: boolean): void {
  todayTaskPageActive = active;

  if (
    active ||
    snapshot.status !== "ready" ||
    snapshot.keptInPlaceTaskIds.length === 0
  ) {
    return;
  }

  snapshot = { ...snapshot, keptInPlaceTaskIds: [] };
  notifyListeners();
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
  const keptInPlaceTaskIds = snapshot.keptInPlaceTaskIds.filter(
    (taskId) => taskId !== id,
  );
  if (done && todayTaskPageActive) {
    keptInPlaceTaskIds.push(id);
  }

  snapshot = {
    ...snapshot,
    now,
    tasks: snapshot.tasks.map((item) =>
      item.id === id ? { ...item, completedAt } : item,
    ),
    persistenceNotice: null,
    keptInPlaceTaskIds,
  };

  const persisted = persistTasks(snapshot.tasks);
  if (!persisted) {
    snapshot = { ...snapshot, persistenceNotice: "unavailable" };
  }

  notifyListeners();
  return true;
}

export function addTask(input: NewTaskInput): Task {
  if (snapshot.status !== "ready") {
    throw new Error("Cannot add tasks before the task store is ready.");
  }

  const task: Task = {
    id: crypto.randomUUID(),
    ...input,
    subtasks: [],
    completedAt: null,
  };
  const tasks = [...snapshot.tasks, task];
  snapshot = {
    ...snapshot,
    tasks,
    now: new Date(),
    persistenceNotice: null,
  };

  if (!persistTasks(tasks)) {
    snapshot = { ...snapshot, persistenceNotice: "unavailable" };
  }

  notifyListeners();
  return task;
}

export function updateTask(id: string, input: UpdateTaskInput): Task {
  if (snapshot.status !== "ready") {
    throw new Error("Cannot update tasks before the task store is ready.");
  }

  const task = snapshot.tasks.find((item) => item.id === id);

  if (!task) {
    throw new Error(`Cannot update missing task "${id}".`);
  }

  const updatedTask = { ...task, ...input };
  const tasks = snapshot.tasks.map((item) =>
    item.id === id ? updatedTask : item,
  );
  snapshot = {
    ...snapshot,
    tasks,
    now: new Date(),
    persistenceNotice: null,
  };

  if (!persistTasks(tasks)) {
    snapshot = { ...snapshot, persistenceNotice: "unavailable" };
  }

  notifyListeners();
  return updatedTask;
}

export function deleteTask(id: string): void {
  if (snapshot.status !== "ready") {
    throw new Error("Cannot delete tasks before the task store is ready.");
  }

  if (!snapshot.tasks.some((item) => item.id === id)) {
    throw new Error(`Cannot delete missing task "${id}".`);
  }

  const tasks = snapshot.tasks.filter((item) => item.id !== id);
  snapshot = {
    ...snapshot,
    tasks,
    now: new Date(),
    persistenceNotice: null,
    keptInPlaceTaskIds: snapshot.keptInPlaceTaskIds.filter(
      (taskId) => taskId !== id,
    ),
  };

  if (!persistTasks(tasks)) {
    snapshot = { ...snapshot, persistenceNotice: "unavailable" };
  }

  notifyListeners();
}

function updateTaskSubtasks(
  taskId: string,
  update: (task: Task) => Task["subtasks"] | null,
): boolean {
  if (snapshot.status !== "ready") {
    throw new Error("Cannot update subtasks before the task store is ready.");
  }

  const task = snapshot.tasks.find((item) => item.id === taskId);

  if (!task) {
    throw new Error(`Cannot update subtasks for missing task "${taskId}".`);
  }

  const subtasks = update(task);

  if (subtasks === null) {
    return false;
  }

  const updatedTask = { ...task, subtasks };
  const tasks = snapshot.tasks.map((item) =>
    item.id === taskId ? updatedTask : item,
  );
  snapshot = {
    ...snapshot,
    tasks,
    now: new Date(),
    persistenceNotice: null,
  };

  if (!persistTasks(tasks)) {
    snapshot = { ...snapshot, persistenceNotice: "unavailable" };
  }

  notifyListeners();
  return true;
}

export function addSubtask(taskId: string, title: string): Task["subtasks"][number] {
  const normalizedTitle = title.trim();

  if (!normalizedTitle) {
    throw new Error("Subtask title cannot be empty.");
  }

  const subtask = {
    id: crypto.randomUUID(),
    title: normalizedTitle,
    done: false,
  };

  updateTaskSubtasks(taskId, (task) => [...task.subtasks, subtask]);
  return subtask;
}

export function setSubtaskDone(
  taskId: string,
  subtaskId: string,
  done: boolean,
): boolean {
  return updateTaskSubtasks(taskId, (task) => {
    const subtask = task.subtasks.find((item) => item.id === subtaskId);

    if (!subtask) {
      throw new Error(`Cannot update missing subtask "${subtaskId}".`);
    }

    if (subtask.done === done) {
      return null;
    }

    return task.subtasks.map((item) =>
      item.id === subtaskId ? { ...item, done } : item,
    );
  });
}

export function deleteSubtask(taskId: string, subtaskId: string): void {
  updateTaskSubtasks(taskId, (task) => {
    if (!task.subtasks.some((item) => item.id === subtaskId)) {
      throw new Error(`Cannot delete missing subtask "${subtaskId}".`);
    }

    return task.subtasks.filter((item) => item.id !== subtaskId);
  });
}
