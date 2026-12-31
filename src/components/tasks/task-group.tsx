import { useId } from "react";
import type { ComponentType, SVGProps } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";

type TaskGroupProps = {
  title: string;
  tasks: Task[];
  now: Date;
  headingLevel?: "h2" | "h3";
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: "default" | "danger";
  emptyText?: string;
};

export function TaskGroup({
  title,
  tasks,
  now,
  headingLevel = "h2",
  icon: Icon,
  tone = "default",
  emptyText,
}: TaskGroupProps) {
  const headingId = useId();
  const Heading = headingLevel;
  const isEmpty = tasks.length === 0;

  if (isEmpty && !emptyText) {
    return null;
  }

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div
        className={cn(
          "flex items-center gap-2",
          tone === "danger" ? "text-danger" : "text-foreground",
        )}
      >
        {Icon ? (
          <Icon aria-hidden="true" className="size-6 shrink-0" />
        ) : null}
        <Heading
          id={headingId}
          className={cn(
            "flex items-baseline gap-2 font-semibold",
            headingLevel === "h2" ? "text-xl" : "text-lg",
          )}
        >
          {title}
          <span className="text-sm font-normal text-muted-foreground">
            ({tasks.length})
          </span>
        </Heading>
      </div>

      {isEmpty ? (
        <p className="rounded-lg border border-dashed border-border bg-surface px-4 py-6 text-sm text-muted-foreground">
          {emptyText}
        </p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} now={now} />
          ))}
        </ul>
      )}
    </section>
  );
}
