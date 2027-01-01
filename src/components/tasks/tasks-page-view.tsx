"use client";

import { useId, useState } from "react";
import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import { useTasks } from "@/hooks/use-tasks";
import { sampleCourses } from "@/lib/sample-data";
import { groupTasks } from "@/lib/tasks";
import type { Task } from "@/types";
import { TaskGroup } from "@/components/tasks/task-group";

type StatusFilter = "open" | "completed" | "all";
type PriorityFilter = "any" | Task["priority"];
type SortOrder = "due-soonest" | "due-latest" | "priority";

const PRIORITY_RANK: Record<Task["priority"], number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function sortTasks(tasks: Task[], sortOrder: SortOrder): Task[] {
  return [...tasks].sort((first, second) => {
    const dueDifference = Date.parse(first.due) - Date.parse(second.due);

    if (sortOrder === "due-latest") {
      return -dueDifference;
    }

    if (sortOrder === "priority") {
      return (
        PRIORITY_RANK[first.priority] - PRIORITY_RANK[second.priority] ||
        dueDifference
      );
    }

    return dueDifference;
  });
}

function TasksPageSkeleton() {
  return (
    <div
      aria-label="Loading tasks"
      role="status"
      className="space-y-6"
    >
      <div
        aria-hidden="true"
        className="h-24 rounded-lg bg-surface-muted"
      />
      <div aria-hidden="true" className="space-y-3">
        <div className="h-16 rounded-lg bg-surface-muted" />
        <div className="h-16 rounded-lg bg-surface-muted" />
        <div className="h-16 rounded-lg bg-surface-muted" />
      </div>
    </div>
  );
}

export function TasksPageView() {
  const snapshot = useTasks();
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("open");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("any");
  const [sortOrder, setSortOrder] = useState<SortOrder>("due-soonest");
  const courseId = useId();
  const statusId = useId();
  const priorityId = useId();
  const sortId = useId();

  if (snapshot.status === "loading") {
    return <TasksPageSkeleton />;
  }

  const matchingTasks = snapshot.tasks.filter((task) => {
    const matchesCourse =
      courseFilter === "all" ||
      (courseFilter === "none"
        ? task.courseId === null
        : task.courseId === courseFilter);
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "completed"
        ? task.completedAt !== null
        : task.completedAt === null);
    const matchesPriority =
      priorityFilter === "any" || task.priority === priorityFilter;

    return matchesCourse && matchesStatus && matchesPriority;
  });
  const openTasks = matchingTasks.filter(
    (task) => task.completedAt === null,
  );
  const groups = groupTasks(openTasks, snapshot.now);
  const completedTasks = sortTasks(
    matchingTasks.filter((task) => task.completedAt !== null),
    sortOrder,
  );
  const clearFilters = () => {
    setCourseFilter("all");
    setStatusFilter("open");
    setPriorityFilter("any");
    setSortOrder("due-soonest");
  };
  const filtersAreDefault =
    courseFilter === "all" &&
    statusFilter === "open" &&
    priorityFilter === "any" &&
    sortOrder === "due-soonest";
  const showCompleted = statusFilter !== "open" && completedTasks.length > 0;
  const matchingCountLabel =
    matchingTasks.length === 1
      ? "1 matching task"
      : `${matchingTasks.length} matching tasks`;

  return (
    <div className="space-y-8">
      <section
        aria-label="Task filters"
        className="space-y-4 rounded-lg border border-border border-l-4 border-l-highlight bg-surface p-4"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <label htmlFor={courseId} className="text-sm font-medium">
              Course
            </label>
            <select
              id={courseId}
              value={courseFilter}
              onChange={(event) => setCourseFilter(event.currentTarget.value)}
              className="min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <option value="all">All courses</option>
              {sampleCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code}
                </option>
              ))}
              <option value="none">No course</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={statusId} className="text-sm font-medium">
              Status
            </label>
            <select
              id={statusId}
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.currentTarget.value as StatusFilter)
              }
              className="min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <option value="open">Open</option>
              <option value="completed">Completed</option>
              <option value="all">All</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={priorityId} className="text-sm font-medium">
              Priority
            </label>
            <select
              id={priorityId}
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(
                  event.currentTarget.value as PriorityFilter,
                )
              }
              className="min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <option value="any">Any priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor={sortId} className="text-sm font-medium">
              Sort
            </label>
            <select
              id={sortId}
              value={sortOrder}
              onChange={(event) =>
                setSortOrder(event.currentTarget.value as SortOrder)
              }
              className="min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <option value="due-soonest">Due soonest</option>
              <option value="due-latest">Due latest</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <p
            role="status"
            aria-live="polite"
            className="text-sm font-medium tabular-nums text-muted-foreground"
          >
            {matchingCountLabel}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            disabled={filtersAreDefault}
            className="min-h-11 rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
          >
            Clear filters
          </button>
        </div>
      </section>

      {matchingTasks.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-surface px-4 py-8 text-center text-muted-foreground">
          No tasks match these filters
        </p>
      ) : (
        <div className="space-y-8">
          <TaskGroup
            title="Overdue"
            tasks={sortTasks(groups.overdue, sortOrder)}
            now={snapshot.now}
            icon={ExclamationCircleIcon}
            tone="danger"
          />
          <TaskGroup
            title="Today"
            tasks={sortTasks(groups.today, sortOrder)}
            now={snapshot.now}
          />
          <TaskGroup
            title="Next 7 days"
            tasks={sortTasks(groups.thisWeek, sortOrder)}
            now={snapshot.now}
          />
          <TaskGroup
            title="Later"
            tasks={sortTasks(groups.later, sortOrder)}
            now={snapshot.now}
          />
          {showCompleted ? (
            <TaskGroup
              key={statusFilter}
              title="Completed"
              tasks={completedTasks}
              count={completedTasks.length}
              now={snapshot.now}
              collapsible
              defaultExpanded
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
