import { useId, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import type { ComponentType, SVGProps } from "react";
import { TaskRow } from "@/components/tasks/task-row";
import type { Task } from "@/types";
import { cn } from "@/lib/utils";

type TaskGroupProps = {
  title: string;
  tasks: Task[];
  now: Date;
  count?: number;
  animateCompletionTaskIds?: ReadonlySet<string>;
  headingLevel?: "h2" | "h3";
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  tone?: "default" | "danger";
  emptyText?: string;
  collapsible?: boolean;
  defaultExpanded?: boolean;
};

export function TaskGroup({
  title,
  tasks,
  now,
  count,
  animateCompletionTaskIds,
  headingLevel = "h2",
  icon: Icon,
  tone = "default",
  emptyText,
  collapsible = false,
  defaultExpanded,
}: TaskGroupProps) {
  const headingId = useId();
  const contentId = useId();
  const Heading = headingLevel;
  const isEmpty = tasks.length === 0;
  const taskCount =
    count ?? tasks.filter((task) => task.completedAt === null).length;
  const [expanded, setExpanded] = useState(
    defaultExpanded ?? !collapsible,
  );

  if (isEmpty && !emptyText) {
    return null;
  }

  const taskList = (
    <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          now={now}
          animateCompletion={animateCompletionTaskIds?.has(task.id)}
        />
      ))}
    </ul>
  );
  const content = isEmpty ? (
    <p className="rounded-lg border border-dashed border-border bg-surface px-4 py-6 text-sm text-muted-foreground">
      {emptyText}
    </p>
  ) : (
    taskList
  );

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
        {collapsible ? (
          <Heading
            id={headingId}
            className={cn(
              "font-semibold",
              headingLevel === "h2" ? "text-xl" : "text-lg",
            )}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={contentId}
              onClick={() => setExpanded((current) => !current)}
              className="flex min-h-11 items-center gap-2 rounded-md px-2 -ml-2 text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span className="flex items-baseline gap-2">
                {title}
                <span className="text-sm font-normal text-muted-foreground">
                  ({taskCount})
                </span>
              </span>
              <ChevronDownIcon
                aria-hidden="true"
                className={cn(
                  "size-5 shrink-0 text-muted-foreground transition-transform",
                  expanded && "rotate-180",
                )}
              />
            </button>
          </Heading>
        ) : (
          <Heading
            id={headingId}
            className={cn(
              "flex items-baseline gap-2 font-semibold",
              headingLevel === "h2" ? "text-xl" : "text-lg",
            )}
          >
            {title}
            <span className="text-sm font-normal text-muted-foreground">
              ({taskCount})
            </span>
          </Heading>
        )}
      </div>

      {collapsible ? (
        <div id={contentId} hidden={!expanded}>
          {content}
        </div>
      ) : (
        content
      )}
    </section>
  );
}
