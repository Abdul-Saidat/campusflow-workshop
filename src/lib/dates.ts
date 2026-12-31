const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
});

const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});

const dayHeadingFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const weekdayFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
});

export function startOfDay(date: Date): Date {
  const result = new Date(date.getTime());
  result.setHours(0, 0, 0, 0);
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setDate(result.getDate() + days);
  return result;
}

export function isSameDay(first: Date, second: Date): boolean {
  return startOfDay(first).getTime() === startOfDay(second).getTime();
}

export function formatTime(date: Date): string {
  return timeFormatter.format(date);
}

export function formatLongDate(date: Date): string {
  return longDateFormatter
    .formatToParts(date)
    .filter((part) => ["weekday", "day", "month"].includes(part.type))
    .map((part) => part.value)
    .join(" ");
}

export function formatDayHeading(date: Date): string {
  return dayHeadingFormatter
    .formatToParts(date)
    .filter((part) => ["weekday", "day", "month"].includes(part.type))
    .map((part) => part.value)
    .join(" ");
}

export function formatDue(due: string | Date, now: Date): string {
  const dueDate = due instanceof Date ? new Date(due.getTime()) : new Date(due);

  if (isSameDay(dueDate, now)) {
    return `Today · ${formatTime(dueDate)}`;
  }

  if (isSameDay(dueDate, addDays(now, 1))) {
    return `Tomorrow · ${formatTime(dueDate)}`;
  }

  if (isSameDay(dueDate, addDays(now, -1))) {
    return `Yesterday · ${formatTime(dueDate)}`;
  }

  const dueDay = startOfDay(dueDate);
  const today = startOfDay(now);
  const weekLimit = addDays(now, 7);

  if (dueDay > today && dueDate <= weekLimit) {
    return `${weekdayFormatter.format(dueDate)} · ${formatTime(dueDate)}`;
  }

  return shortDateFormatter
    .formatToParts(dueDate)
    .filter((part) => ["day", "month"].includes(part.type))
    .map((part) => part.value)
    .join(" ");
}
