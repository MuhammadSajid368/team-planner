import { Inbox, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type TaskEmptyStateProps = {
  workspaceLabel: string;
  onAddTask?: () => void;
  canCreate?: boolean;
};

export function TaskEmptyState({
  workspaceLabel,
  onAddTask,
  canCreate = Boolean(onAddTask),
}: TaskEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/70 px-6 py-14 text-center shadow-sm">
      <span
        className="mb-4 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground"
        aria-hidden="true"
      >
        <Inbox className="size-5" />
      </span>
      <h3 className="text-base font-semibold tracking-tight text-foreground">
        No tasks yet
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {canCreate
          ? `Your ${workspaceLabel.toLowerCase()} workspace is empty. Add a task to start planning the next piece of work.`
          : `Your ${workspaceLabel.toLowerCase()} workspace is empty. Ask an owner or member to add the first task.`}
      </p>
      {canCreate && onAddTask ? (
        <Button className="mt-5" onClick={onAddTask}>
          <Plus data-icon="inline-start" />
          Add task
        </Button>
      ) : null}
    </div>
  );
}
