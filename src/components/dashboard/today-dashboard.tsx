"use client";

import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import { NextClassCard } from "@/components/dashboard/next-class-card";
import { TaskGroup } from "@/components/tasks/task-group";
import { formatDayHeading, formatLongDate } from "@/lib/dates";
import { groupTasks, groupTasksByDay } from "@/lib/tasks";
import { useTasks } from "@/hooks/use-tasks";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { cn } from "@/lib/utils";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading today's tasks"
      className="mx-auto w-full max-w-[45rem] space-y-6"
    >
      <div aria-hidden="true" className="space-y-2">
        <div className="h-10 w-2/3 rounded-md bg-surface-muted" />
        <div className="h-4 w-4/5 rounded-md bg-surface-muted" />
      </div>
      <div aria-hidden="true" className="space-y-3">
        <div className="h-16 rounded-lg bg-surface-muted" />
        <div className="h-16 rounded-lg bg-surface-muted" />
        <div className="h-16 rounded-lg bg-surface-muted" />
      </div>
    </div>
  );
}

export function TodayDashboard() {
  const snapshot = useTasks();
  const { selectedTaskId } = useTaskDetails();

  if (snapshot.status === "loading") {
    return <DashboardSkeleton />;
  }

  const taskDetailsOpen = selectedTaskId !== null;
  const { tasks, now } = snapshot;
  const groups = groupTasks(tasks, now);
  const weekGroups = groupTasksByDay(groups.thisWeek);
  const greeting =
    now.getHours() < 12
      ? "Good morning"
      : now.getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  const todaySummary =
    groups.today.length === 0
      ? null
      : `${groups.today.length} ${
          groups.today.length === 1 ? "task" : "tasks"
        } due today`;
  const overdueSummary =
    groups.overdue.length === 0
      ? null
      : groups.overdue.length === 1
        ? "1 task overdue"
        : `${groups.overdue.length} overdue`;
  const summary = [todaySummary, overdueSummary].filter(Boolean).join(", ");

  return (
    <div className="mx-auto w-full max-w-[45rem] space-y-6 xl:max-w-none">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold leading-tight lg:text-4xl">
          {formatLongDate(now)}
        </h1>
        <p className="text-muted-foreground">
          {greeting}.{summary ? ` ${summary}.` : ""}
        </p>
      </header>

      <div
        className={cn(
          "space-y-8",
          !taskDetailsOpen &&
            "xl:grid xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start xl:gap-x-8 xl:gap-y-8 xl:space-y-0",
        )}
      >
        <div className="space-y-8">
          <TaskGroup
            title="Overdue"
            tasks={groups.overdue}
            now={now}
            icon={ExclamationCircleIcon}
            tone="danger"
          />
          <TaskGroup
            title="Due today"
            tasks={groups.today}
            now={now}
            emptyText="Nothing else due today."
          />
        </div>
        <NextClassCard now={now} />
        <div className="space-y-8 xl:col-start-1">
          {weekGroups.length > 0 ? (
            <section aria-labelledby="this-week-heading" className="space-y-4">
              <h2
                id="this-week-heading"
                className="text-xl font-semibold text-foreground"
              >
                This week
              </h2>
              <div className="space-y-6">
                {weekGroups.map(({ date, tasks: dayTasks }) => (
                  <TaskGroup
                    key={date.getTime()}
                    title={formatDayHeading(date)}
                    tasks={dayTasks}
                    now={now}
                    headingLevel="h3"
                  />
                ))}
              </div>
            </section>
          ) : null}
          <TaskGroup
            title="Completed today"
            tasks={groups.completedToday}
            now={now}
            collapsible
          />
        </div>
      </div>
    </div>
  );
}
