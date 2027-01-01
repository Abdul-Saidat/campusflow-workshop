"use client";

import { startTransition, useEffect, useId, useState } from "react";
import { useTaskDetails } from "@/components/task-details/task-details-provider";
import { useTasks } from "@/hooks/use-tasks";
import { addDays, formatDayHeading, isSameDay } from "@/lib/dates";
import { sampleClassSessions, sampleCourses } from "@/lib/sample-data";
import { cn } from "@/lib/utils";
import type { ClassSession, Course, Task } from "@/types";

const DAY_COUNT = 7;
const FIRST_HOUR = 8;
const LAST_HOUR = 18;
const HOUR_LABELS = Array.from(
  { length: LAST_HOUR - FIRST_HOUR },
  (_, index) => FIRST_HOUR + index,
);
const MINUTES_IN_VISIBLE_DAY = (LAST_HOUR - FIRST_HOUR) * 60;
const FIRST_MINUTE = FIRST_HOUR * 60;
const COURSE_BY_ID = new Map(
  sampleCourses.map((course) => [course.id, course]),
);
const WEEK_RANGE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const WEEKDAY_SHORT_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
});
const DEADLINE_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

function getMonday(date: Date): Date {
  const monday = new Date(date);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function getMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getTaskMinutes(task: Task): number {
  const due = new Date(task.due);

  return due.getHours() * 60 + due.getMinutes();
}

function isOutsideClassHours(task: Task): boolean {
  const due = new Date(task.due);
  const minutes =
    due.getHours() * 60 + due.getMinutes() + due.getSeconds() / 60;

  return minutes < FIRST_MINUTE || minutes > LAST_HOUR * 60;
}

function getTasksForDay(tasks: Task[], date: Date): Task[] {
  return tasks
    .filter(
      (task) =>
        task.completedAt === null && isSameDay(new Date(task.due), date),
    )
    .sort((first, second) => Date.parse(first.due) - Date.parse(second.due));
}

type AgendaItem =
  | { type: "class"; session: ClassSession }
  | { type: "task"; task: Task };

function getAgendaItemMinutes(item: AgendaItem): number {
  return item.type === "class"
    ? getMinutes(item.session.start)
    : getTaskMinutes(item.task);
}

function getAgendaItems(date: Date, tasks: Task[]): AgendaItem[] {
  const weekday = ((date.getDay() + 6) % DAY_COUNT) + 1;
  const items: AgendaItem[] = [
    ...sampleClassSessions
      .filter((session) => session.weekday === weekday)
      .map((session) => ({ type: "class" as const, session })),
    ...getTasksForDay(tasks, date).map((task) => ({ type: "task" as const, task })),
  ];

  return items.sort((first, second) => {
    const timeDifference =
      getAgendaItemMinutes(first) - getAgendaItemMinutes(second);

    if (timeDifference !== 0) {
      return timeDifference;
    }

    if (first.type === second.type) {
      return 0;
    }

    return first.type === "class" ? -1 : 1;
  });
}

function groupTasksByDueMinute(tasks: Task[]): {
  minute: number;
  tasks: Task[];
}[] {
  const groups = new Map<number, Task[]>();

  for (const task of tasks) {
    const minute = getTaskMinutes(task);
    const group = groups.get(minute);

    if (group) {
      group.push(task);
    } else {
      groups.set(minute, [task]);
    }
  }

  return [...groups.entries()]
    .sort(([firstMinute], [secondMinute]) => firstMinute - secondMinute)
    .map(([minute, groupedTasks]) => ({ minute, tasks: groupedTasks }));
}

function getSessionPosition(
  session: ClassSession,
): { top: string; height: string } | null {
  const start = Math.max(getMinutes(session.start), FIRST_MINUTE);
  const end = Math.min(getMinutes(session.end), LAST_HOUR * 60);

  if (start >= end) {
    return null;
  }

  return {
    top: `${((start - FIRST_MINUTE) / MINUTES_IN_VISIBLE_DAY) * 100}%`,
    height: `${((end - start) / MINUTES_IN_VISIBLE_DAY) * 100}%`,
  };
}

function getDeadlinePosition(minute: number): {
  top: string;
  transform: string;
} {
  const transform =
    minute <= FIRST_MINUTE
      ? "translateY(0)"
      : minute >= LAST_HOUR * 60
        ? "translateY(-100%)"
        : "translateY(-50%)";

  return {
    top: `${((minute - FIRST_MINUTE) / MINUTES_IN_VISIBLE_DAY) * 100}%`,
    transform,
  };
}

function getClockPosition(now: Date): number | null {
  const minutes =
    now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

  if (minutes < FIRST_MINUTE || minutes > LAST_HOUR * 60) {
    return null;
  }

  return ((minutes - FIRST_MINUTE) / MINUTES_IN_VISIBLE_DAY) * 100;
}

function getLocalDateTime(date: Date, time: string): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}T${time}`;
}

function formatTimeRange(session: ClassSession): string {
  return `${session.start}–${session.end}`;
}

function SessionTimeRange({
  session,
  date,
}: {
  session: ClassSession;
  date: Date;
}) {
  return (
    <>
      <time dateTime={getLocalDateTime(date, session.start)}>
        {session.start}
      </time>
      <span aria-hidden="true">–</span>
      <time dateTime={getLocalDateTime(date, session.end)}>
        {session.end}
      </time>
    </>
  );
}

function formatKind(kind: ClassSession["kind"]): string {
  return kind[0].toUpperCase() + kind.slice(1);
}

function getCourse(session: ClassSession): Course | undefined {
  return COURSE_BY_ID.get(session.courseId);
}

function TaskDeadlineButton({
  task,
  date,
  openTask,
}: {
  task: Task;
  date: Date;
  openTask: (taskId: string, trigger: HTMLButtonElement) => void;
}) {
  const due = new Date(task.due);
  const timeLabel = DEADLINE_TIME_FORMATTER.format(due);

  return (
    <button
      type="button"
      aria-label={`Open details for "${task.title}", due ${formatDayHeading(date)} at ${timeLabel}`}
      onClick={(event) => openTask(task.id, event.currentTarget)}
      className="flex min-h-11 min-w-0 w-full items-center gap-2 rounded-md border border-border border-l-4 border-l-highlight bg-surface px-2 text-left text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <time dateTime={task.due} className="shrink-0 tabular-nums">
        {timeLabel}
      </time>
      <span className="min-w-0 truncate">{task.title}</span>
    </button>
  );
}

function DayHeading({
  date,
  today,
}: {
  date: Date;
  today: Date;
}) {
  return (
    <div className="flex min-h-14 flex-col justify-center gap-0.5 px-2 py-2">
      <h2 className="text-sm font-semibold text-foreground sm:text-base">
        {formatDayHeading(date)}
      </h2>
      {isSameDay(date, today) ? (
        <span className="text-sm font-medium text-primary">Today</span>
      ) : null}
    </div>
  );
}

function SessionDetails({
  session,
  date,
  course,
}: {
  session: ClassSession;
  date: Date;
  course: Course | undefined;
}) {
  const courseCode = course?.code ?? session.courseId;

  return (
    <>
      <span className="block truncate font-semibold">{courseCode}</span>
      <span className="flex items-center gap-0.5 tabular-nums">
        <SessionTimeRange session={session} date={date} />
      </span>
      <span className="block truncate text-muted-foreground">
        {session.location}
      </span>
    </>
  );
}

function MobileDayAgenda({
  date,
  items,
  today,
  openTask,
}: {
  date: Date;
  items: AgendaItem[];
  today: Date;
  openTask: (taskId: string, trigger: HTMLButtonElement) => void;
}) {
  return (
    <section
      aria-labelledby={`mobile-day-${date.getTime()}`}
      className="space-y-3"
    >
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h2
          id={`mobile-day-${date.getTime()}`}
          aria-live="polite"
          aria-atomic="true"
          className="font-semibold text-foreground"
        >
          {formatDayHeading(date)}
        </h2>
        {isSameDay(date, today) ? (
          <span className="rounded-full bg-highlight px-2.5 py-1 text-sm font-medium text-ink">
            Today
          </span>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No classes or deadlines for this day.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            if (item.type === "task") {
              return (
                <li key={item.task.id}>
                  <TaskDeadlineButton
                    task={item.task}
                    date={date}
                    openTask={openTask}
                  />
                </li>
              );
            }

            const { session } = item;
            const course = getCourse(session);

            return (
              <li key={session.id}>
                <article
                  data-course={course?.color}
                  aria-label={`${course?.title ?? session.courseId}, ${formatDayHeading(date)}, ${formatTimeRange(session)}, ${formatKind(session.kind)}, ${session.location}`}
                  className="course-tint course-border rounded-md border border-border border-l-[3px] p-3 text-sm text-foreground"
                >
                  <p className="font-semibold">
                    {course?.code ?? session.courseId}
                    {course ? ` · ${course.title}` : ""}
                  </p>
                  <p className="mt-1 tabular-nums">
                    <SessionTimeRange session={session} date={date} />
                    <span aria-hidden="true"> · </span>
                    {formatKind(session.kind)}
                  </p>
                  <p className="mt-1 text-muted-foreground">{session.location}</p>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ScheduleLoadingState() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading schedule…</span>
      <div aria-hidden="true" className="h-24 rounded-lg bg-surface-muted" />
      <div
        aria-hidden="true"
        className="h-[24rem] rounded-lg border border-border bg-surface"
      />
    </div>
  );
}

export function SchedulePageView() {
  const taskSnapshot = useTasks();
  const { openTask } = useTaskDetails();
  const [clock, setClock] = useState<Date | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [showWeekend, setShowWeekend] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(
    null,
  );
  const showWeekendId = useId();
  useEffect(() => {
    const now = new Date();
    startTransition(() => {
      setClock(now);
      setSelectedDayIndex((now.getDay() + 6) % DAY_COUNT);
    });

    const intervalId = window.setInterval(() => {
      const currentTime = new Date();
      startTransition(() => setClock(currentTime));
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  if (
    !clock ||
    taskSnapshot.status === "loading" ||
    selectedDayIndex === null
  ) {
    return <ScheduleLoadingState />;
  }

  const weekStart = addDays(getMonday(clock), weekOffset * DAY_COUNT);
  const dates = Array.from({ length: DAY_COUNT }, (_, index) =>
    addDays(weekStart, index),
  );
  const visibleDates = showWeekend ? dates : dates.slice(0, 5);
  const visibleWeekdayCount = visibleDates.length;
  const rangeEnd = dates[showWeekend ? 6 : 4];
  const weekRange = `${WEEK_RANGE_FORMATTER.format(weekStart)} – ${WEEK_RANGE_FORMATTER.format(rangeEnd)}`;
  const visibleTasks = taskSnapshot.tasks;
  const selectedDate = addDays(weekStart, selectedDayIndex);

  function sessionsForDay(date: Date): ClassSession[] {
    const weekday = ((date.getDay() + 6) % DAY_COUNT) + 1;

    return sampleClassSessions
      .filter((session) => session.weekday === weekday)
      .sort((first, second) => getMinutes(first.start) - getMinutes(second.start));
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
          Schedule
        </h1>
        <p className="max-w-prose text-muted-foreground">
          See your week clearly and make space for what matters.
        </p>
      </header>

      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <nav
          aria-label="Schedule week navigation"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setWeekOffset((offset) => offset - 1)}
            className="min-h-11 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Previous week
          </button>
          <button
            type="button"
            onClick={() => {
              const now = new Date();
              setClock(now);
              setWeekOffset(0);
              setSelectedDayIndex((now.getDay() + 6) % DAY_COUNT);
            }}
            disabled={weekOffset === 0}
            className="min-h-11 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
          >
            This week
          </button>
          <button
            type="button"
            onClick={() => setWeekOffset((offset) => offset + 1)}
            className="min-h-11 rounded-md border border-border px-3 text-sm font-medium text-foreground hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Next week
          </button>
        </nav>

        <p
          aria-live="polite"
          aria-atomic="true"
          className="text-sm font-medium tabular-nums text-muted-foreground"
        >
          {weekRange}
        </p>

        <label
          htmlFor={showWeekendId}
          className="hidden min-h-11 items-center gap-2 text-sm font-medium text-foreground md:inline-flex"
        >
          <input
            id={showWeekendId}
            type="checkbox"
            checked={showWeekend}
            onChange={(event) => setShowWeekend(event.currentTarget.checked)}
            className="size-5 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          />
          Show weekend
        </label>
      </div>

      <div className="space-y-4 md:hidden">
        <nav
          aria-label="Choose a day"
          className="-mx-1 overflow-x-auto px-1 pb-1"
        >
          <div className="grid min-w-[20.75rem] grid-cols-7 gap-1">
            {dates.map((date, index) => {
              const isSelected = selectedDayIndex === index;
              const isToday = isSameDay(date, clock);

              return (
                <button
                  key={date.getTime()}
                  type="button"
                  aria-label={`Show ${formatDayHeading(date)}${isToday ? ", today" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDayIndex(index)}
                  className={cn(
                    "flex min-h-12 min-w-11 flex-col items-center justify-center rounded-md border px-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-surface text-foreground hover:bg-surface-muted",
                    isToday && !isSelected && "border-primary text-primary",
                  )}
                >
                  <span>{WEEKDAY_SHORT_FORMATTER.format(date)}</span>
                  <span className="tabular-nums">{date.getDate()}</span>
                </button>
              );
            })}
          </div>
        </nav>
        <MobileDayAgenda
          date={selectedDate}
          items={getAgendaItems(selectedDate, visibleTasks)}
          today={clock}
          openTask={openTask}
        />
      </div>

      <section
        aria-label={`Weekly class timetable, ${weekRange}`}
        tabIndex={0}
        className="hidden overflow-x-auto rounded-lg border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:block"
      >
        <div
          className={
            showWeekend
              ? "min-w-[70rem]"
              : "min-w-[54rem]"
          }
        >
          <div
            className="grid border-b border-border bg-surface-muted"
            style={{
              gridTemplateColumns: `4.5rem repeat(${visibleWeekdayCount}, minmax(0, 1fr))`,
            }}
          >
            <div className="flex min-h-14 items-center justify-end px-2 text-sm font-medium text-muted-foreground">
              Time
            </div>
            {visibleDates.map((date) => (
              <div key={date.getTime()} className="border-l border-border">
                <DayHeading date={date} today={clock} />
              </div>
            ))}
          </div>
          <div
            className="grid"
            style={{
              gridTemplateColumns: `4.5rem repeat(${visibleWeekdayCount}, minmax(0, 1fr))`,
            }}
          >
            <div
              className="relative grid h-[45rem] grid-rows-10 pr-2 text-right text-sm tabular-nums text-muted-foreground"
              style={{ gridColumn: 1, gridRow: "1 / span 1" }}
            >
              {HOUR_LABELS.map((hour) => (
                <span key={hour} className="relative -translate-y-1/2">
                  {String(hour).padStart(2, "0")}:00
                </span>
              ))}
              <span className="absolute right-2 bottom-0 translate-y-1/2">
                {LAST_HOUR}:00
              </span>
            </div>

            {visibleDates.map((date, index) => {
              const sessions = sessionsForDay(date);
              const dayTasks = getTasksForDay(visibleTasks, date);
              const inHoursTasks = dayTasks.filter(
                (task) => !isOutsideClassHours(task),
              );
              const deadlineGroups = groupTasksByDueMinute(inHoursTasks);
              const currentTimePosition = isSameDay(date, clock)
                ? getClockPosition(clock)
                : null;

              return (
                <div
                  key={date.getTime()}
                  className="relative h-[45rem] border-l border-border"
                  style={{ gridColumn: index + 2, gridRow: "1 / span 1" }}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 grid grid-rows-10"
                  >
                    {HOUR_LABELS.map((hour) => (
                      <div
                        key={hour}
                        className="border-b border-border first:border-t"
                      />
                    ))}
                  </div>

                  {sessions.map((session) => {
                    const position = getSessionPosition(session);
                    const course = getCourse(session);

                    if (!position) {
                      return null;
                    }

                    return (
                      <article
                        key={session.id}
                        data-course={course?.color}
                        aria-label={`${course?.title ?? session.courseId}, ${formatDayHeading(date)}, ${formatTimeRange(session)}, ${formatKind(session.kind)}, ${session.location}`}
                        className="course-tint course-border absolute z-10 mx-1 flex flex-col justify-center overflow-hidden rounded-md border border-border border-l-[3px] px-2 py-1 text-sm leading-tight text-foreground"
                        style={{
                          ...position,
                          left: "0.25rem",
                          right: "0.25rem",
                        }}
                      >
                        <SessionDetails
                          session={session}
                          date={date}
                          course={course}
                        />
                      </article>
                    );
                  })}

                  {deadlineGroups.map(({ minute, tasks }) => (
                    <div
                      key={minute}
                      className="absolute left-1 right-1 z-20 flex flex-col gap-1"
                      style={getDeadlinePosition(minute)}
                    >
                      {tasks.map((task) => (
                        <TaskDeadlineButton
                          key={task.id}
                          task={task}
                          date={date}
                          openTask={openTask}
                        />
                      ))}
                    </div>
                  ))}

                  {currentTimePosition !== null ? (
                    <div
                      role="img"
                      aria-label={`Current time, ${DEADLINE_TIME_FORMATTER.format(clock)}`}
                      className="pointer-events-none absolute inset-x-0 z-30 border-t-2 border-primary"
                      style={{ top: `${currentTimePosition}%` }}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-1 -top-1 size-2 rounded-full bg-primary"
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div
            className="grid border-t border-border"
            style={{
              gridTemplateColumns: `4.5rem repeat(${visibleWeekdayCount}, minmax(0, 1fr))`,
            }}
          >
            <div aria-hidden="true" />
            {visibleDates.map((date, index) => {
              const outsideTasks = getTasksForDay(visibleTasks, date).filter(
                isOutsideClassHours,
              );

              return (
                <div
                  key={date.getTime()}
                  className="border-l border-border p-3"
                  style={{ gridColumn: index + 2 }}
                >
                  {outsideTasks.length > 0 ? (
                    <section
                      aria-labelledby={`outside-hours-${date.getTime()}`}
                      className="space-y-2"
                    >
                      <h3
                        id={`outside-hours-${date.getTime()}`}
                        className="text-sm font-semibold text-foreground"
                      >
                        Due outside class hours
                      </h3>
                      <ul className="space-y-2">
                        {outsideTasks.map((task) => (
                          <li key={task.id}>
                            <TaskDeadlineButton
                              task={task}
                              date={date}
                              openTask={openTask}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
