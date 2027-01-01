"use client";

import { useLayoutEffect } from "react";
import { ExclamationCircleIcon } from "@heroicons/react/24/outline";
import { NextClassCard } from "@/components/dashboard/next-class-card";
import { TaskGroup } from "@/components/tasks/task-group";
import { formatDayHeading, formatDue, formatLongDate } from "@/lib/dates";
import { groupTasks, groupTasksByDay } from "@/lib/tasks";
import { useTasks } from "@/hooks/use-tasks";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { sampleCourses } from "@/lib/sample-data";
import {
  setTaskDone,
  setTodayTaskPageActive,
} from "@/lib/task-store";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";

function TodayProgress({ done, total }: { done: number; total: number }) {
  if (total === 0) {
    return null;
  }

  const message =
    done === total
      ? "All done for today. Well done!"
      : `${done} of ${total} done today. Keep going.`;

  return (
    <section aria-label="Today's progress" className="space-y-2">
      <p className="text-sm font-medium">
        {message}
      </p>
      <div
        role="progressbar"
        aria-label="Today's task completion"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={message}
        className="h-2 overflow-hidden rounded-full bg-surface-muted"
      >
        <div
          aria-hidden="true"
          className="h-full rounded-full bg-highlight"
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </section>
  );
}

function StartHereCard({ task, now }: { task: Task; now: Date }) {
  const { announceTaskChange } = useTaskDetails();
  const course = sampleCourses.find(
    (sampleCourse) => sampleCourse.id === task.courseId,
  );
  const courseLabel =
    course?.code ?? (task.courseId === null ? "No course" : "Unknown course");

  return (
    <section
      aria-labelledby="start-here-heading"
      className="space-y-3 rounded-lg border border-border bg-surface p-4"
    >
      <div className="space-y-2">
        <h2 id="start-here-heading" className="text-lg font-semibold">
          Start here
        </h2>
        <p className="break-words font-medium text-foreground">{task.title}</p>
        <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span>{courseLabel}</span>
          <span aria-hidden="true">·</span>
          <time className="tabular-nums" dateTime={task.due}>
            {formatDue(task.due, now)}
          </time>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          if (setTaskDone(task.id, true)) {
            announceTaskChange(true);
          }
        }}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:w-auto"
      >
        Mark complete
      </button>
    </section>
  );
}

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

  useLayoutEffect(() => {
    setTodayTaskPageActive(true);
    return () => setTodayTaskPageActive(false);
  }, []);

  if (snapshot.status === "loading") {
    return <DashboardSkeleton />;
  }

  const taskDetailsOpen = selectedTaskId !== null;
  const { tasks, now } = snapshot;
  const keptInPlaceTaskIds = new Set(snapshot.keptInPlaceTaskIds);
  const groups = groupTasks(tasks, now);
  const visibleGroups = groupTasks(tasks, now, keptInPlaceTaskIds);
  const progressDone = groups.completedToday.length;
  const progressTotal =
    groups.overdue.length + groups.today.length + progressDone;
  const startTask =
    groups.overdue[0] ?? groups.today[0] ?? groups.thisWeek[0];
  const weekGroups = groupTasksByDay(visibleGroups.thisWeek);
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

      <TodayProgress done={progressDone} total={progressTotal} />
      {startTask ? <StartHereCard task={startTask} now={now} /> : null}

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
            tasks={visibleGroups.overdue}
            now={now}
            icon={ExclamationCircleIcon}
            tone="danger"
            animateCompletionTaskIds={keptInPlaceTaskIds}
          />
          <TaskGroup
            title="Due today"
            tasks={visibleGroups.today}
            now={now}
            emptyText="Nothing else due today."
            animateCompletionTaskIds={keptInPlaceTaskIds}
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
                    animateCompletionTaskIds={keptInPlaceTaskIds}
                  />
                ))}
              </div>
            </section>
          ) : null}
          <TaskGroup
            title="Completed today"
            tasks={groups.completedToday}
            now={now}
            count={groups.completedToday.length}
            collapsible
          />
        </div>
      </div>
    </div>
  );
}
