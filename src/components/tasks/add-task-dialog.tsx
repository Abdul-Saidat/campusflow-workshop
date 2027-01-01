"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { XMarkIcon } from "@heroicons/react/20/solid";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { useTasks } from "@/hooks/use-tasks";
import { sampleCourses } from "@/lib/sample-data";
import { addTask, updateTask } from "@/lib/task-store";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";

type TaskDraft = {
  title: string;
  courseId: string;
  due: string;
  priority: Task["priority"] | "";
  notes: string;
};

type TaskField = keyof TaskDraft;
type TaskErrors = Partial<Record<TaskField, string>>;

const EMPTY_DRAFT: TaskDraft = {
  title: "",
  courseId: "",
  due: "",
  priority: "",
  notes: "",
};

const FIELD_ORDER: TaskField[] = [
  "title",
  "courseId",
  "due",
  "priority",
  "notes",
];

const inputClassName =
  "min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

function parsePriority(value: string): TaskDraft["priority"] {
  if (value === "low" || value === "medium" || value === "high") {
    return value;
  }

  return "";
}

function validateDraft(draft: TaskDraft): TaskErrors {
  const errors: TaskErrors = {};
  const title = draft.title.trim();

  if (!title) {
    errors.title = "Enter a task title.";
  } else if (title.length > 120) {
    errors.title = "Use 120 characters or fewer for the title.";
  }

  if (
    draft.courseId &&
    !sampleCourses.some((course) => course.id === draft.courseId)
  ) {
    errors.courseId = "Choose a course from the list.";
  }

  if (!draft.due) {
    errors.due = "Choose a due date and time.";
  } else if (!Number.isFinite(new Date(draft.due).getTime())) {
    errors.due = "Enter a valid due date and time.";
  }

  if (
    draft.priority &&
    !["low", "medium", "high"].includes(draft.priority)
  ) {
    errors.priority = "Choose a priority from the list.";
  }

  if (draft.notes.length > 1000) {
    errors.notes = "Use 1000 characters or fewer for notes.";
  }

  return errors;
}

function formatLocalDateTime(value: string): string {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function AddTaskDialog() {
  const {
    isAddTaskOpen,
    editingTaskId,
    initialCourseId,
    closeAddTask,
    openCreatedTask,
  } = useTaskDetails();
  const snapshot = useTasks();
  const editingTask =
    snapshot.status === "ready" && editingTaskId
      ? snapshot.tasks.find((task) => task.id === editingTaskId) ?? null
      : null;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const courseRef = useRef<HTMLSelectElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);
  const priorityRef = useRef<HTMLSelectElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const courseId = useId();
  const dueId = useId();
  const priorityId = useId();
  const notesId = useId();
  const [draft, setDraft] = useState<TaskDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<TaskErrors>({});

  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isAddTaskOpen && !dialog.open) {
      setDraft(
        editingTask
          ? {
              title: editingTask.title,
              courseId: editingTask.courseId ?? "",
              due: formatLocalDateTime(editingTask.due),
              priority: editingTask.priority,
              notes: editingTask.notes,
            }
          : { ...EMPTY_DRAFT, courseId: initialCourseId ?? "" },
      );
      setErrors({});
      dialog.showModal();
    } else if (!isAddTaskOpen && dialog.open) {
      dialog.close();
    }
  }, [editingTask, initialCourseId, isAddTaskOpen]);

  const updateField = <Field extends TaskField>(
    field: Field,
    value: TaskDraft[Field],
  ) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateDraft(draft);
    setErrors(nextErrors);
    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);

    if (firstInvalidField) {
      window.requestAnimationFrame(() => {
        const refs: Record<TaskField, HTMLElement | null> = {
          title: titleRef.current,
          courseId: courseRef.current,
          due: dueRef.current,
          priority: priorityRef.current,
          notes: notesRef.current,
        };
        refs[firstInvalidField]?.focus();
      });
      return;
    }

    const input = {
      title: draft.title.trim(),
      courseId: draft.courseId || null,
      due: new Date(draft.due).toISOString(),
      priority: draft.priority || "medium",
      notes: draft.notes.trim(),
    };

    setDraft(EMPTY_DRAFT);
    setErrors({});

    if (editingTask) {
      updateTask(editingTask.id, input);
      closeAddTask();
      return;
    }

    const task = addTask(input);
    openCreatedTask(task.id);
  };

  const fieldError = (field: TaskField) => errors[field];
  const fieldDescription = (field: TaskField, id: string) =>
    fieldError(field) ? `${id}-error` : undefined;
  const fieldClass = (field: TaskField) =>
    cn(inputClassName, fieldError(field) && "border-danger");

  return (
    <dialog
      id="add-task-dialog"
      ref={dialogRef}
      aria-labelledby={`${titleId}-heading`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closeAddTask();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        closeAddTask();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overscroll-y-contain overflow-y-auto rounded-xl border border-border bg-surface p-0 text-foreground shadow-overlay backdrop:bg-ink/40"
    >
      <div className="p-6">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id={`${titleId}-heading`}
              className="font-display text-balance text-2xl font-semibold"
            >
              {editingTask ? "Edit task" : "Add task"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {editingTask
                ? "Make a quick update to your coursework list."
                : "Add a task to your coursework list."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close add task form"
            onClick={closeAddTask}
            className="flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <XMarkIcon aria-hidden="true" className="size-5" />
          </button>
        </header>

        <form
          noValidate
          autoComplete="off"
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor={titleId} className="text-sm font-medium">
              Title <span className="text-danger">(required)</span>
            </label>
            <input
              ref={titleRef}
              id={titleId}
              name="title"
              type="text"
              required
              minLength={1}
              maxLength={120}
              value={draft.title}
              onChange={(event) => updateField("title", event.target.value)}
              aria-invalid={Boolean(fieldError("title")) || undefined}
              aria-describedby={fieldDescription("title", titleId)}
              className={fieldClass("title")}
            />
            {fieldError("title") ? (
              <p
                id={`${titleId}-error`}
                aria-live="polite"
                className="text-sm text-danger"
              >
                {fieldError("title")}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={courseId} className="text-sm font-medium">
              Course (optional)
            </label>
            <select
              ref={courseRef}
              id={courseId}
              name="courseId"
              value={draft.courseId}
              onChange={(event) => updateField("courseId", event.target.value)}
              aria-invalid={Boolean(fieldError("courseId")) || undefined}
              aria-describedby={fieldDescription("courseId", courseId)}
              className={fieldClass("courseId")}
            >
              <option value="">No course</option>
              {sampleCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} — {course.title}
                </option>
              ))}
            </select>
            {fieldError("courseId") ? (
              <p
                id={`${courseId}-error`}
                aria-live="polite"
                className="text-sm text-danger"
              >
                {fieldError("courseId")}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={dueId} className="text-sm font-medium">
              Due date and time <span className="text-danger">(required)</span>
            </label>
            <input
              ref={dueRef}
              id={dueId}
              name="due"
              type="datetime-local"
              required
              value={draft.due}
              onChange={(event) => updateField("due", event.target.value)}
              aria-invalid={Boolean(fieldError("due")) || undefined}
              aria-describedby={fieldDescription("due", dueId)}
              className={fieldClass("due")}
            />
            {fieldError("due") ? (
              <p
                id={`${dueId}-error`}
                aria-live="polite"
                className="text-sm text-danger"
              >
                {fieldError("due")}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={priorityId} className="text-sm font-medium">
              Priority (optional)
            </label>
            <select
              ref={priorityRef}
              id={priorityId}
              name="priority"
              value={draft.priority}
              onChange={(event) =>
                updateField("priority", parsePriority(event.target.value))
              }
              aria-invalid={Boolean(fieldError("priority")) || undefined}
              aria-describedby={fieldDescription("priority", priorityId)}
              className={fieldClass("priority")}
            >
              <option value="">Medium (default)</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            {fieldError("priority") ? (
              <p
                id={`${priorityId}-error`}
                aria-live="polite"
                className="text-sm text-danger"
              >
                {fieldError("priority")}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor={notesId} className="text-sm font-medium">
              Notes (optional)
            </label>
            <textarea
              ref={notesRef}
              id={notesId}
              name="notes"
              rows={4}
              maxLength={1000}
              value={draft.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              aria-invalid={Boolean(fieldError("notes")) || undefined}
              aria-describedby={fieldDescription("notes", notesId)}
              className={cn(
                inputClassName,
                "resize-y",
                fieldError("notes") && "border-danger",
              )}
            />
            <p className="text-right text-sm text-muted-foreground">
              {draft.notes.length}/1000
            </p>
            {fieldError("notes") ? (
              <p
                id={`${notesId}-error`}
                aria-live="polite"
                className="text-sm text-danger"
              >
                {fieldError("notes")}
              </p>
            ) : null}
          </div>

          <footer className="flex flex-col gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeAddTask}
              className="min-h-11 rounded-md border border-border px-4 py-2 font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {editingTask ? "Save changes" : "Add task"}
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
