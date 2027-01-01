import type { Task } from "@/types";
import { addDays, isSameDay, startOfDay } from "@/lib/dates";

type TaskGroups = {
  overdue: Task[];
  today: Task[];
  thisWeek: Task[];
  later: Task[];
  completedToday: Task[];
};

function sortByDueDate(tasks: Task[]): Task[] {
  return tasks.sort(
    (first, second) => Date.parse(first.due) - Date.parse(second.due),
  );
}

export function groupTasks(
  tasks: Task[],
  now: Date,
  keptInPlaceTaskIds: ReadonlySet<string> = new Set(),
): TaskGroups {
  const groups: TaskGroups = {
    overdue: [],
    today: [],
    thisWeek: [],
    later: [],
    completedToday: [],
  };
  const tomorrow = startOfDay(addDays(now, 1));
  const weekLimit = addDays(now, 7);

  for (const task of tasks) {
    const due = new Date(task.due);

    if (task.completedAt !== null) {
      if (isSameDay(new Date(task.completedAt), now)) {
        groups.completedToday.push(task);
      }
      if (!keptInPlaceTaskIds.has(task.id)) {
        continue;
      }
    }

    if (due.getTime() < now.getTime()) {
      groups.overdue.push(task);
    } else if (isSameDay(due, now)) {
      groups.today.push(task);
    } else if (due >= tomorrow && due <= weekLimit) {
      groups.thisWeek.push(task);
    } else if (due > weekLimit) {
      groups.later.push(task);
    }
  }

  return {
    overdue: sortByDueDate(groups.overdue),
    today: sortByDueDate(groups.today),
    thisWeek: sortByDueDate(groups.thisWeek),
    later: sortByDueDate(groups.later),
    completedToday: sortByDueDate(groups.completedToday),
  };
}

export function groupTasksByDay(
  tasks: Task[],
): { date: Date; tasks: Task[] }[] {
  const days = new Map<number, { date: Date; tasks: Task[] }>();

  for (const task of tasks) {
    const date = startOfDay(new Date(task.due));
    const timestamp = date.getTime();
    const day = days.get(timestamp);

    if (day) {
      day.tasks.push(task);
    } else {
      days.set(timestamp, { date, tasks: [task] });
    }
  }

  return [...days.values()].sort(
    (first, second) => first.date.getTime() - second.date.getTime(),
  );
}

export function subtaskProgress(task: Task): string | null {
  if (task.subtasks.length === 0) {
    return null;
  }

  const completed = task.subtasks.filter((subtask) => subtask.done).length;
  return `${completed} of ${task.subtasks.length}`;
}
