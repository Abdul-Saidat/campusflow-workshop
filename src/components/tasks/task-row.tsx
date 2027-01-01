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
  animateCompletion?: boolean;
};

export function TaskRow({
  task,
  now,
  animateCompletion = false,
}: TaskRowProps) {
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
        "flex items-start gap-3 border-l-2 border-transparent px-4 py-3 transition-[background-color] duration-150 ease-out motion-reduce:transition-none",
        isSelected && "border-l-primary bg-surface-muted",
        isDone && "delay-200 bg-surface-muted motion-reduce:delay-0",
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
        className="flex size-11 shrink-0 items-center justify-center rounded-full transition-transform duration-100 ease-out active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transform-none motion-reduce:transition-none"
      >
        <span
          aria-hidden="true"
          data-animate={isDone && animateCompletion ? "true" : undefined}
          className={cn(
            "task-checkbox-indicator flex size-5 items-center justify-center rounded-full border-2",
            isDone
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border-strong",
          )}
        >
          <CheckIcon
            className={cn(
              "size-3 transition-[clip-path] duration-150 ease-out motion-reduce:transition-none",
              isDone
                ? "[clip-path:inset(0_0_0_0)]"
                : "[clip-path:inset(0_100%_0_0)]",
            )}
          />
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
              "relative font-medium transition-colors duration-150 ease-out motion-reduce:transition-none",
              isDone
                ? "delay-200 text-muted-foreground motion-reduce:delay-0"
                : "text-foreground",
            )}
          >
            <span className="line-clamp-2 break-words">{task.title}</span>
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 line-clamp-2 break-words text-transparent decoration-muted-foreground decoration-1 line-through transition-[clip-path] duration-200 ease-out [clip-path:inset(0_100%_0_0)] motion-reduce:transition-none",
                isDone &&
                  "[clip-path:inset(0_0_0_0)] delay-200 motion-reduce:delay-0",
              )}
            >
              {task.title}
            </span>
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
