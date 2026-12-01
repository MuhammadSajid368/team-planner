import { Circle, CircleCheck, CircleDot } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { getStatusLabel } from "@/features/tasks/utils";
import type { TaskStatus } from "@/features/tasks/types";

const statusConfig: Record<
  TaskStatus,
  {
    className: string;
    icon: typeof Circle;
  }
> = {
  todo: {
    className: "border-border bg-muted/80 text-muted-foreground",
    icon: Circle,
  },
  doing: {
    className:
      "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-200",
    icon: CircleDot,
  },
  done: {
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
    icon: CircleCheck,
  },
};

type TaskStatusBadgeProps = {
  status: TaskStatus;
  className?: string;
};

export function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={cn("gap-1 rounded-md px-1.5 font-medium", config.className, className)}
    >
      <Icon className="size-3" aria-hidden="true" />
      <span>{getStatusLabel(status)}</span>
    </Badge>
  );
}
