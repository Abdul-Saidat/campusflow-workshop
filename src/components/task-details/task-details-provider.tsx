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
import { cn } from "@/lib/utils";

type TaskDetailsContextValue = {
  selectedTaskId: string | null;
  openTask: (taskId: string, trigger: HTMLButtonElement) => void;
  closeTask: () => void;
};

const TaskDetailsContext = createContext<TaskDetailsContextValue | null>(null);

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
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const previousPathnameRef = useRef(pathname);

  const openTask = useCallback(
    (taskId: string, trigger: HTMLButtonElement) => {
      triggerRef.current = trigger;
      setSelectedTaskId(taskId);
    },
    [],
  );

  const closeTask = useCallback(() => {
    const trigger = triggerRef.current;
    triggerRef.current = null;
    setSelectedTaskId(null);
    trigger?.focus();
  }, []);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) {
      return;
    }

    previousPathnameRef.current = pathname;
    triggerRef.current = null;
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

  const value = useMemo(
    () => ({ selectedTaskId, openTask, closeTask }),
    [selectedTaskId, openTask, closeTask],
  );

  return (
    <TaskDetailsContext.Provider value={value}>
      {children}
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
