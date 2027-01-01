"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { deleteTask } from "@/lib/task-store";
import { cn } from "@/lib/utils";

type TaskDetailsContextValue = {
  selectedTaskId: string | null;
  openTask: (taskId: string, trigger: HTMLButtonElement) => void;
  isAddTaskOpen: boolean;
  editingTaskId: string | null;
  initialCourseId: string | null;
  openAddTask: (trigger: HTMLButtonElement, courseId?: string) => void;
  openEditTask: (taskId: string, trigger: HTMLButtonElement) => void;
  closeAddTask: () => void;
  openCreatedTask: (taskId: string) => void;
  focusTaskRow: (taskId: string) => void;
  closeTask: () => void;
  deletingTaskId: string | null;
  openDeleteConfirmation: (taskId: string) => void;
  closeDeleteConfirmation: () => void;
  confirmTaskDeletion: () => void;
  announceTaskChange: (done: boolean) => void;
};

const TaskDetailsContext = createContext<TaskDetailsContextValue | null>(null);

function focusTaskRowById(taskId: string): void {
  const trigger = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-task-row-trigger]"),
  ).find((item) => item.dataset.taskRowTrigger === taskId);

  if (trigger && trigger.getClientRects().length > 0) {
    trigger.focus();
  } else {
    document.getElementById("main")?.focus();
  }
}

export function useTaskDetails() {
  const context = useContext(TaskDetailsContext);

  if (!context) {
    throw new Error("useTaskDetails must be used within TaskDetailsProvider.");
  }

  return context;
}

export function TaskDetailsProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [initialCourseId, setInitialCourseId] = useState<string | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const addTaskTriggerRef = useRef<HTMLButtonElement | null>(null);
  const previousPathnameRef = useRef(pathname);
  const announcementTimerRef = useRef<number | null>(null);

  const openTask = useCallback(
    (taskId: string, trigger: HTMLButtonElement) => {
      triggerRef.current = trigger;
      setSelectedTaskId(taskId);
    },
    [],
  );

  const openAddTask = useCallback(
    (trigger: HTMLButtonElement, courseId?: string) => {
      addTaskTriggerRef.current = trigger;
      setEditingTaskId(null);
      setInitialCourseId(courseId ?? null);
      setIsAddTaskOpen(true);
    },
    [],
  );

  const openEditTask = useCallback(
    (taskId: string, trigger: HTMLButtonElement) => {
      addTaskTriggerRef.current = trigger;
      setEditingTaskId(taskId);
      setInitialCourseId(null);
      setIsAddTaskOpen(true);
    },
    [],
  );

  const closeAddTask = useCallback(() => {
    const trigger = addTaskTriggerRef.current;
    addTaskTriggerRef.current = null;
    setEditingTaskId(null);
    setInitialCourseId(null);
    setIsAddTaskOpen(false);

    window.requestAnimationFrame(() => {
      if (trigger && trigger.getClientRects().length > 0) {
        trigger.focus();
      } else {
        document.getElementById("main")?.focus();
      }
    });
  }, []);

  const openCreatedTask = useCallback((taskId: string) => {
    triggerRef.current = addTaskTriggerRef.current;
    addTaskTriggerRef.current = null;
    setEditingTaskId(null);
    setInitialCourseId(null);
    setIsAddTaskOpen(false);
    setSelectedTaskId(taskId);
  }, []);

  const focusTaskRow = useCallback((taskId: string) => {
    focusTaskRowById(taskId);
  }, []);

  const closeTask = useCallback(() => {
    const trigger = triggerRef.current;
    const taskId = trigger?.dataset.taskRowTrigger;
    triggerRef.current = null;
    setSelectedTaskId(null);

    window.requestAnimationFrame(() => {
      if (taskId) {
        focusTaskRowById(taskId);
      } else if (trigger && trigger.getClientRects().length > 0) {
        trigger.focus();
      } else {
        document.getElementById("main")?.focus();
      }
    });
  }, []);

  const announce = useCallback((message: string) => {
    if (announcementTimerRef.current !== null) {
      window.clearTimeout(announcementTimerRef.current);
    }

    setAnnouncement("");
    announcementTimerRef.current = window.setTimeout(() => {
      setAnnouncement(message);
      announcementTimerRef.current = null;
    }, 50);
  }, []);

  const announceTaskChange = useCallback(
    (done: boolean) => announce(done ? "Task completed" : "Task reopened"),
    [announce],
  );

  const openDeleteConfirmation = useCallback((taskId: string) => {
    setDeletingTaskId(taskId);
  }, []);

  const closeDeleteConfirmation = useCallback(() => {
    setDeletingTaskId(null);
  }, []);

  const confirmTaskDeletion = useCallback(() => {
    if (!deletingTaskId) {
      throw new Error("Cannot confirm deletion without a selected task.");
    }

    deleteTask(deletingTaskId);
    setDeletingTaskId(null);
    setSelectedTaskId(null);
    triggerRef.current = null;
    addTaskTriggerRef.current = null;
    setEditingTaskId(null);
    setInitialCourseId(null);
    setIsAddTaskOpen(false);
    announce("Task deleted");

    window.requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>("#main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      } else {
        document.getElementById("main")?.focus();
      }
    });
  }, [announce, deletingTaskId]);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;
    triggerRef.current = null;
    addTaskTriggerRef.current = null;
    setEditingTaskId(null);
    setInitialCourseId(null);
    setDeletingTaskId(null);
    setIsAddTaskOpen(false);
    setSelectedTaskId(null);
  }, [pathname]);

  useEffect(() => {
    if (!selectedTaskId) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        window.matchMedia("(min-width: 64rem)").matches
      ) {
        event.preventDefault();
        closeTask();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedTaskId, closeTask]);

  useEffect(
    () => () => {
      if (announcementTimerRef.current !== null) {
        window.clearTimeout(announcementTimerRef.current);
      }
    },
    [],
  );

  const value = useMemo(
    () => ({
      selectedTaskId,
      openTask,
      isAddTaskOpen,
      editingTaskId,
      initialCourseId,
      openAddTask,
      openEditTask,
      closeAddTask,
      openCreatedTask,
      focusTaskRow,
      closeTask,
      deletingTaskId,
      openDeleteConfirmation,
      closeDeleteConfirmation,
      confirmTaskDeletion,
      announceTaskChange,
    }),
    [
      selectedTaskId,
      openTask,
      isAddTaskOpen,
      editingTaskId,
      initialCourseId,
      openAddTask,
      openEditTask,
      closeAddTask,
      openCreatedTask,
      focusTaskRow,
      closeTask,
      deletingTaskId,
      openDeleteConfirmation,
      closeDeleteConfirmation,
      confirmTaskDeletion,
      announceTaskChange,
    ],
  );

  return (
    <TaskDetailsContext.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </TaskDetailsContext.Provider>
  );
}

export function TaskDetailsMain({ children }: { children: ReactNode }) {
  const { selectedTaskId } = useTaskDetails();

  return (
    <main
      id="main"
      tabIndex={-1}
      className={cn(
        "mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16 pb-[calc(10rem+env(safe-area-inset-bottom))] md:pb-16 xl:max-w-[72rem]",
        selectedTaskId && "lg:max-w-[100rem] lg:pr-[27.75rem]",
      )}
    >
      {children}
    </main>
  );
}
