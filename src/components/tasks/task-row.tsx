"use client";

import {
  CheckIcon,
  ExclamationCircleIcon,
  FlagIcon,
} from "@heroicons/react/16/solid";
import { formatDue } from "@/lib/dates";
import { sampleCourses } from "@/lib/sample-data";
import { setTaskDone } from "@/lib/task-store";
import { subtaskProgress } from "@/lib/tasks";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";
import { useTaskDetails } from "@/components/task-details/task-details-provider";

type TaskRowProps = {
  task: Task;
  now: Date;
};

export function TaskRow({ task, now }: TaskRowProps) {
  const {
    selectedTaskId,
    openTask,
    focusTaskRow,
    announceTaskChange,
  } = useTaskDetails();
  const isSelected = selectedTaskId === task.id;
  const isDone = task.completedAt !== null;
  const course = sampleCourses.find(
    (sampleCourse) => sampleCourse.id === task.courseId,
  );
  const courseLabel =
    course?.code ?? (task.courseId === null ? "No course" : "Unknown course");
  const progress = subtaskProgress(task);
  const overdue =
    task.completedAt === null && Date.parse(task.due) < now.getTime();
  const dueLabel = formatDue(task.due, now);

  const handleCompletionToggle = () => {
    const done = !isDone;

    if (!setTaskDone(task.id, done)) {
      return;
    }

    announceTaskChange(done);
    window.requestAnimationFrame(() => focusTaskRow(task.id));
  };

  return (
    <li
      className={cn(
        "flex items-start gap-3 border-l-2 border-transparent px-4 py-3",
        isSelected && "border-l-primary bg-surface-muted",
      )}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={isDone}
        aria-label={
          isDone ? `Reopen "${task.title}"` : `Mark "${task.title}" as done`
        }
        onClick={handleCompletionToggle}
        className="flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 items-center justify-center rounded-full border-2",
            isDone
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border-strong",
          )}
        >
          {isDone ? <CheckIcon className="size-3" /> : null}
        </span>
      </button>

      <button
        type="button"
        aria-label={`Open details for "${task.title}"`}
        aria-expanded={isSelected}
        aria-controls={
          isSelected
            ? "task-details-panel task-details-dialog"
            : undefined
        }
        data-task-row-trigger={task.id}
        onClick={(event) => openTask(task.id, event.currentTarget)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "line-clamp-2 break-words font-medium",
              isDone
                ? "text-muted-foreground line-through"
                : "text-foreground",
            )}
          >
            {task.title}
          </p>

          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              {course ? (
                <span
                  aria-hidden="true"
                  data-course={course.color}
                  className="course-dot size-2.5 shrink-0 rounded-full"
                />
              ) : null}
              <span className="truncate">{courseLabel}</span>
            </span>

            {progress ? (
              <span className="whitespace-nowrap">{progress} subtasks</span>
            ) : null}

            {task.priority === "high" ? (
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-warning">
                <FlagIcon aria-hidden="true" className="size-4 shrink-0" />
                High priority
              </span>
            ) : null}

            <span
              className={cn(
                "inline-flex items-center gap-1 whitespace-nowrap tabular-nums min-[400px]:ml-auto max-[399px]:basis-full",
                overdue ? "text-danger" : "text-muted-foreground",
              )}
            >
              {overdue ? (
                <span className="inline-flex items-center gap-1">
                  <ExclamationCircleIcon
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  Overdue ·
                </span>
              ) : null}
              <time dateTime={task.due}>{dueLabel}</time>
            </span>
          </div>
        </div>
      </button>
    </li>
  );
}
