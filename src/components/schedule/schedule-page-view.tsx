"use client";

import { startTransition, useEffect, useId, useState } from "react";
import { addDays, formatDayHeading, isSameDay } from "@/lib/dates";
import { sampleClassSessions, sampleCourses } from "@/lib/sample-data";
import type { ClassSession, Course } from "@/types";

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
  sessions,
  today,
}: {
  date: Date;
  sessions: ClassSession[];
  today: Date;
}) {
  return (
    <section aria-labelledby={`mobile-day-${date.getTime()}`} className="space-y-3">
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h2
          id={`mobile-day-${date.getTime()}`}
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
      {sessions.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No classes scheduled for this day.
        </p>
      ) : (
        <ul className="space-y-3">
          {sessions.map((session) => {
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
  const [scheduleClock, setScheduleClock] = useState<{
    currentWeekStart: Date;
    today: Date;
  } | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [showWeekend, setShowWeekend] = useState(false);
  const showWeekendId = useId();
  useEffect(() => {
    const now = new Date();

    startTransition(() => {
      setScheduleClock({ currentWeekStart: getMonday(now), today: now });
    });
  }, []);

  if (!scheduleClock) {
    return <ScheduleLoadingState />;
  }

  const { currentWeekStart, today } = scheduleClock;
  const weekStart = addDays(currentWeekStart, weekOffset * DAY_COUNT);
  const dates = Array.from({ length: DAY_COUNT }, (_, index) =>
    addDays(weekStart, index),
  );
  const visibleDates = showWeekend ? dates : dates.slice(0, 5);
  const visibleWeekdayCount = visibleDates.length;
  const rangeEnd = dates[showWeekend ? 6 : 4];
  const weekRange = `${WEEK_RANGE_FORMATTER.format(weekStart)} – ${WEEK_RANGE_FORMATTER.format(rangeEnd)}`;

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
              setScheduleClock({
                currentWeekStart: getMonday(now),
                today: now,
              });
              setWeekOffset(0);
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
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-foreground"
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

      <div className="space-y-6 md:hidden">
        {visibleDates.map((date) => (
          <MobileDayAgenda
            key={date.getTime()}
            date={date}
            sessions={sessionsForDay(date)}
            today={today}
          />
        ))}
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
                <DayHeading date={date} today={today} />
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
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
