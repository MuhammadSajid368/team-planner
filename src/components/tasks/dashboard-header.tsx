import { Eye, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TASK_LIMIT, type WorkspaceId } from "@/features/tasks/types";
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
  workspace: WorkspaceId;
  taskCount: number;
  canCreate: boolean;
  isGuestView: boolean;
  onAddTask: () => void;
};

const copy: Record<
  WorkspaceId,
  { title: string; description: string; eyebrow: string }
> = {
  personal: {
    eyebrow: "Personal workspace",
    title: "My tasks",
    description:
      "Keep personal priorities clear and move the next important item forward.",
  },
  team: {
    eyebrow: "Team workspace",
    title: "Team tasks",
    description:
      "Track shared work across the team and keep everyone aligned on progress.",
  },
};

export function DashboardHeader({
  workspace,
  taskCount,
  canCreate,
  isGuestView,
  onAddTask,
}: DashboardHeaderProps) {
  const content = copy[workspace];
  const atCapacity = taskCount >= TASK_LIMIT;
  const nearLimit = !atCapacity && taskCount >= TASK_LIMIT - 1;

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 space-y-2">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          {content.eyebrow}
        </p>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {content.title}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
            {content.description}
          </p>
          {isGuestView ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Eye className="size-3.5" aria-hidden="true" />
              View only · Guest role
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
        <p
          className={cn(
            "inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-medium tabular-nums",
            atCapacity
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : nearLimit
                ? "border-amber-200 bg-amber-50/80 text-amber-900"
                : "border-border bg-card text-muted-foreground"
          )}
          aria-live="polite"
        >
          {taskCount} of {TASK_LIMIT} tasks
          {atCapacity ? " · At capacity" : ""}
        </p>
        {canCreate ? (
          <Button onClick={onAddTask} className="min-h-9 px-3">
            <Plus data-icon="inline-start" />
            Add task
          </Button>
        ) : null}
      </div>
    </section>
  );
}
