import Link from "next/link";
import { formatTime } from "@/lib/dates";
import { sampleClassSessions, sampleCourses } from "@/lib/sample-data";
import { getNextClassSessions } from "@/lib/schedule";

type NextClassCardProps = {
  now: Date;
};

export function NextClassCard({ now }: NextClassCardProps) {
  const sessions = getNextClassSessions(sampleClassSessions, now);

  return (
    <aside
      aria-labelledby="next-class-heading"
      className="rounded-lg border border-border bg-surface p-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="next-class-heading" className="text-xl font-semibold">
          Next class
        </h2>
        <Link
          href="/schedule"
          className="shrink-0 rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Week view
        </Link>
      </div>

      <ol className="mt-4 space-y-3">
        {sessions.map(({ session, startsAt, endsAt }) => {
          const course = sampleCourses.find(
            (sampleCourse) => sampleCourse.id === session.courseId,
          );

          if (!course) {
            throw new Error(`No sample course found for session "${session.id}".`);
          }

          const kind = `${session.kind[0].toUpperCase()}${session.kind.slice(1)}`;

          return (
            <li
              key={session.id}
              data-course={course.color}
              className="course-tint course-border rounded-md border-l-[3px] p-3"
            >
              <p className="font-semibold text-foreground">{course.code}</p>
              <p className="mt-1 font-medium tabular-nums text-foreground">
                <time dateTime={startsAt.toISOString()}>
                  {formatTime(startsAt)}
                </time>
                {"–"}
                <time dateTime={endsAt.toISOString()}>
                  {formatTime(endsAt)}
                </time>
              </p>
              <p className="mt-1 break-words text-sm text-foreground">
                {kind} · {session.location}
              </p>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
