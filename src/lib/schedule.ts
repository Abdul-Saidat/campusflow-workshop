import type { ClassSession } from "@/types";
import { addDays } from "@/lib/dates";

export type UpcomingClassSession = {
  session: ClassSession;
  startsAt: Date;
  endsAt: Date;
};

function dateAtTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const result = new Date(date.getTime());
  result.setHours(hours, minutes, 0, 0);
  return result;
}

export function getNextClassSessions(
  sessions: ClassSession[],
  now: Date,
): UpcomingClassSession[] {
  const currentWeekday = now.getDay() || 7;

  return sessions
    .map((session) => {
      const daysUntilSession = (session.weekday - currentWeekday + 7) % 7;
      let sessionDate = addDays(now, daysUntilSession);
      let startsAt = dateAtTime(sessionDate, session.start);

      if (startsAt <= now) {
        sessionDate = addDays(sessionDate, 7);
        startsAt = dateAtTime(sessionDate, session.start);
      }

      return {
        session,
        startsAt,
        endsAt: dateAtTime(startsAt, session.end),
      };
    })
    .sort((first, second) => first.startsAt.getTime() - second.startsAt.getTime())
    .slice(0, 2);
}
