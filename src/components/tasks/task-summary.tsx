import { Circle, CircleCheck, CircleDot, ListTodo } from "lucide-react";

import type { TaskSummaryCounts } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

type TaskSummaryProps = {
  summary: TaskSummaryCounts;
};

const items = [
  {
    key: "total",
    label: "Total",
    icon: ListTodo,
    valueClassName: "text-foreground",
    iconClassName: "text-muted-foreground",
  },
  {
    key: "todo",
    label: "To do",
    icon: Circle,
    valueClassName: "text-foreground",
    iconClassName: "text-muted-foreground",
  },
  {
    key: "doing",
    label: "Doing",
    icon: CircleDot,
    valueClassName: "text-sky-800",
    iconClassName: "text-sky-600",
  },
  {
    key: "done",
    label: "Done",
    icon: CircleCheck,
    valueClassName: "text-emerald-800",
    iconClassName: "text-emerald-600",
  },
] as const;

export function TaskSummary({ summary }: TaskSummaryProps) {
  return (
    <section aria-label="Task summary" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {items.map(({ key, label, icon: Icon, valueClassName, iconClassName }) => (
        <div
          key={key}
          className="rounded-xl border border-border/80 bg-card px-3.5 py-3 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <Icon className={cn("size-3.5", iconClassName)} aria-hidden="true" />
          </div>
          <p
            className={cn(
              "mt-1.5 text-xl font-semibold tracking-tight tabular-nums",
              valueClassName
            )}
          >
            {summary[key]}
          </p>
        </div>
      ))}
    </section>
  );
}
