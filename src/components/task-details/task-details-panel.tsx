"use client";

import { useEffect, useId, useRef, type Ref } from "react";
import {
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useTasks } from "@/hooks/use-tasks";
import { formatDue } from "@/lib/dates";
import { sampleCourses } from "@/lib/sample-data";
import {
  addSubtask,
  deleteSubtask,
  setSubtaskDone,
  setTaskDone,
} from "@/lib/task-store";
import { subtaskProgress } from "@/lib/tasks";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";
import { useTaskDetails } from "@/components/task-details/task-details-provider";

type TaskDetailsContentProps = {
  task: Task;
  now: Date;
  titleId: string;
  headingRef: Ref<HTMLHeadingElement>;
  onClose: () => void;
};

function TaskDetailsContent({
  task,
  now,
  titleId,
  headingRef,
  onClose,
}: TaskDetailsContentProps) {
  const {
    announceTaskChange,
    openEditTask,
    openDeleteConfirmation,
  } = useTaskDetails();
  const notesHeadingId = useId();
  const subtasksHeadingId = useId();
  const course = sampleCourses.find(
    (sampleCourse) => sampleCourse.id === task.courseId,
  );
  const courseName =
    course?.title ?? (task.courseId === null ? "No course" : "Unknown course");
  const status =
    task.completedAt !== null
      ? "Completed"
      : Date.parse(task.due) < now.getTime()
        ? "Overdue"
        : "Open";
  const progress = subtaskProgress(task);
  const priority =
    task.priority[0].toUpperCase() + task.priority.slice(1);

  return (
    <>
      <div className="flex justify-end">
        <button
          type="button"
          aria-label="Close task details"
          onClick={onClose}
          className="flex size-11 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <XMarkIcon aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-sm font-medium text-muted-foreground">{courseName}</p>
        <h2
          id={titleId}
          ref={headingRef}
          tabIndex={-1}
          className="break-words text-2xl font-semibold leading-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
        >
          {task.title}
        </h2>
      </div>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-y border-border py-5 text-sm">
        <dt className="text-muted-foreground">Status</dt>
        <dd className="font-medium">{status}</dd>
        <dt className="text-muted-foreground">Due</dt>
        <dd className="font-medium tabular-nums">
          <time dateTime={task.due}>{formatDue(task.due, now)}</time>
        </dd>
        <dt className="text-muted-foreground">Course</dt>
        <dd className="font-medium">{courseName}</dd>
        <dt className="text-muted-foreground">Priority</dt>
        <dd className="font-medium">{priority}</dd>
      </dl>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const done = task.completedAt === null;
            if (setTaskDone(task.id, done)) {
              announceTaskChange(done);
            }
          }}
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {task.completedAt === null ? "Mark complete" : "Reopen"}
        </button>
        <button
          type="button"
          onClick={(event) => openEditTask(task.id, event.currentTarget)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border border-l-4 border-l-highlight bg-surface px-3 py-2 font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <PencilSquareIcon aria-hidden="true" className="size-5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => openDeleteConfirmation(task.id)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-danger/30 px-3 py-2 font-medium text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <TrashIcon aria-hidden="true" className="size-5" />
          Delete
        </button>
      </div>

      <section aria-labelledby={notesHeadingId} className="mt-6 space-y-2">
        <h3 id={notesHeadingId} className="font-semibold">
          Notes
        </h3>
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
          {task.notes || "No notes added."}
        </p>
      </section>

      <section
        aria-labelledby={subtasksHeadingId}
        className="mt-6 space-y-3"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h3 id={subtasksHeadingId} className="font-semibold">
            Subtasks
          </h3>
          {progress ? (
            <p className="text-sm tabular-nums text-muted-foreground">
              {progress}
            </p>
          ) : null}
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const title = new FormData(event.currentTarget).get("subtask");

            if (typeof title !== "string" || !title.trim()) {
              return;
            }

            addSubtask(task.id, title);
            event.currentTarget.reset();
          }}
          className="space-y-2"
        >
          <label
            htmlFor={`${subtasksHeadingId}-new`}
            className="block text-sm font-medium"
          >
            Add a subtask
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`${subtasksHeadingId}-new`}
              name="subtask"
              type="text"
              autoComplete="off"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-border border-l-4 border-l-highlight bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            />
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Add subtask
            </button>
          </div>
        </form>

        {task.subtasks.length > 0 ? (
          <ul className="space-y-2">
            {task.subtasks.map((subtask) => (
              <li
                key={subtask.id}
                className="flex items-center gap-2 rounded-md border border-border bg-surface px-2"
              >
                <label
                  htmlFor={`${subtasksHeadingId}-${subtask.id}`}
                  className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 py-1"
                >
                  <input
                    id={`${subtasksHeadingId}-${subtask.id}`}
                    type="checkbox"
                    checked={subtask.done}
                    onChange={(event) =>
                      setSubtaskDone(
                        task.id,
                        subtask.id,
                        event.currentTarget.checked,
                      )
                    }
                    className="size-5 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  />
                  <span
                    className={cn(
                      "min-w-0 break-words text-sm",
                      subtask.done && "text-muted-foreground line-through",
                    )}
                  >
                    {subtask.title}
                  </span>
                </label>
                <button
                  type="button"
                  aria-label={`Delete subtask "${subtask.title}"`}
                  onClick={() => deleteSubtask(task.id, subtask.id)}
                  className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <TrashIcon aria-hidden="true" className="size-5" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No subtasks.</p>
        )}
      </section>
    </>
  );
}

export function TaskDetailsPanel() {
  const { selectedTaskId, closeTask } = useTaskDetails();
  const snapshot = useTasks();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const desktopHeadingRef = useRef<HTMLHeadingElement>(null);
  const mobileHeadingRef = useRef<HTMLHeadingElement>(null);
  const desktopTitleId = useId();
  const mobileTitleId = useId();
  const task =
    snapshot.status === "ready"
      ? snapshot.tasks.find((item) => item.id === selectedTaskId)
      : undefined;
  const isSelected =
    Boolean(selectedTaskId && task && snapshot.status === "ready");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!isSelected) {
      if (dialog.open) {
        dialog.close();
      }
      return;
    }

    const mediaQuery = window.matchMedia("(max-width: 63.999rem)");
    const syncPresentation = () => {
      if (mediaQuery.matches) {
        if (!dialog.open) {
          dialog.showModal();
        }
        mobileHeadingRef.current?.focus();
      } else {
        if (dialog.open) {
          dialog.close();
        }
        desktopHeadingRef.current?.focus();
      }
    };

    syncPresentation();
    mediaQuery.addEventListener("change", syncPresentation);

    return () => {
      mediaQuery.removeEventListener("change", syncPresentation);
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [isSelected, selectedTaskId, task]);

  return (
    <>
      <aside
        id="task-details-panel"
        aria-labelledby={isSelected ? desktopTitleId : undefined}
        className={cn(
          "fixed inset-y-0 right-0 z-40 hidden w-[26.25rem] flex-col overflow-y-auto border-l border-border bg-surface p-6 text-foreground shadow-overlay",
          isSelected && "lg:flex",
        )}
      >
        {isSelected && task && snapshot.status === "ready" ? (
          <TaskDetailsContent
            task={task}
            now={snapshot.now}
            onClose={closeTask}
            titleId={desktopTitleId}
            headingRef={desktopHeadingRef}
          />
        ) : null}
      </aside>
      <dialog
        id="task-details-dialog"
        ref={dialogRef}
        aria-labelledby={isSelected ? mobileTitleId : undefined}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeTask();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeTask();
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-surface p-0 text-foreground lg:hidden"
      >
        <div className="min-h-full p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          {isSelected && task && snapshot.status === "ready" ? (
            <TaskDetailsContent
              task={task}
              now={snapshot.now}
              onClose={closeTask}
              titleId={mobileTitleId}
              headingRef={mobileHeadingRef}
            />
          ) : null}
        </div>
      </dialog>
    </>
  );
}
