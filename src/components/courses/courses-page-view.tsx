"use client";

import { useId } from "react";
import { TaskGroup } from "@/components/tasks/task-group";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { useTasks } from "@/hooks/use-tasks";
import { formatDayHeading, formatTime } from "@/lib/dates";
import { getNextClassSessions } from "@/lib/schedule";
import { sampleClassSessions, sampleCourses } from "@/lib/sample-data";
import type { ClassSession, Course, Task } from "@/types";

const WEEKDAY_NAME: Record<ClassSession["weekday"], string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

function sortTasksByDue(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (first, second) => Date.parse(first.due) - Date.parse(second.due),
  );
}

function CourseSection({
  course,
  tasks,
  now,
}: {
  course: Course;
  tasks: Task[];
  now: Date;
}) {
  const { openAddTask } = useTaskDetails();
  const scheduleHeadingId = useId();
  const sessions = sampleClassSessions
    .filter((session) => session.courseId === course.id)
    .sort(
      (first, second) =>
        first.weekday - second.weekday ||
        first.start.localeCompare(second.start),
    );
  const nextClass = getNextClassSessions(sessions, now)[0];

  return (
    <section
      data-course={course.color}
      className="space-y-5 border-l-[3px] course-border pl-4 sm:pl-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {course.code}
          </h2>
          <p className="break-words text-muted-foreground">{course.title}</p>
        </div>
        <button
          type="button"
          aria-label={`Add task for ${course.code}`}
          onClick={(event) => openAddTask(event.currentTarget, course.id)}
          className="min-h-11 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Add task
        </button>
      </header>

      <section aria-labelledby={scheduleHeadingId} className="space-y-2">
        <h3
          id={scheduleHeadingId}
          className="text-sm font-semibold text-foreground"
        >
          Weekly class times
        </h3>
        {sessions.length > 0 ? (
          <ul className="space-y-2">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex flex-col gap-1 text-sm sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="font-medium text-foreground sm:w-24 sm:shrink-0">
                  {WEEKDAY_NAME[session.weekday]}
                </span>
                <p className="min-w-0 text-muted-foreground">
                  <time dateTime={session.start} className="tabular-nums">
                    {session.start}
                  </time>
                  {"–"}
                  <time dateTime={session.end} className="tabular-nums">
                    {session.end}
                  </time>
                  <span aria-hidden="true"> · </span>
                  {session.kind}
                  <span aria-hidden="true"> · </span>
                  <span className="break-words text-foreground">
                    {session.location}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No classes scheduled for this course.
          </p>
        )}
      </section>

      <aside
        aria-label={`Next class for ${course.code}`}
        className="flex flex-wrap items-baseline gap-x-2 text-sm"
      >
        <span className="font-semibold text-foreground">Next class</span>
        {nextClass ? (
          <p className="text-muted-foreground">
            <time dateTime={nextClass.startsAt.toISOString()}>
              {formatDayHeading(nextClass.startsAt)} ·{" "}
              {formatTime(nextClass.startsAt)}
            </time>
            <span aria-hidden="true"> · </span>
            {nextClass.session.location}
          </p>
        ) : (
          <p className="text-muted-foreground">No upcoming classes.</p>
        )}
      </aside>

      <TaskGroup
        title="Open tasks"
        tasks={tasks}
        now={now}
        headingLevel="h3"
        emptyText="No open tasks for this course."
      />
    </section>
  );
}

function CoursesPageSkeleton() {
  return (
    <div role="status" aria-label="Loading courses" className="space-y-8">
      <div aria-hidden="true" className="h-16 w-2/3 rounded-md bg-surface-muted" />
      {sampleCourses.map((course) => (
        <div
          key={course.id}
          aria-hidden="true"
          className="h-40 rounded-md border-l-[3px] border-border bg-surface-muted"
        />
      ))}
    </div>
  );
}

export function CoursesPageView() {
  const snapshot = useTasks();

  if (snapshot.status === "loading") {
    return <CoursesPageSkeleton />;
  }

  const openTasks = snapshot.tasks.filter((task) => task.completedAt === null);
  const tasksWithoutCourse = sortTasksByDue(
    openTasks.filter((task) => task.courseId === null),
  );

  return (
    <div className="mx-auto w-full max-w-[54rem] space-y-8">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
          Courses
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Keep your courses together as the semester takes shape.
        </p>
      </header>

      <div className="space-y-10">
        {sampleCourses.map((course) => (
          <CourseSection
            key={course.id}
            course={course}
            tasks={sortTasksByDue(
              openTasks.filter((task) => task.courseId === course.id),
            )}
            now={snapshot.now}
          />
        ))}
        <TaskGroup
          title="Tasks without a course"
          tasks={tasksWithoutCourse}
          now={snapshot.now}
          emptyText="No open tasks without a course."
        />
      </div>
    </div>
  );
}
