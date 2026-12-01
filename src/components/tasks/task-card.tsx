"use client";

import {
  CalendarDays,
  Check,
  Loader2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";

import { MutationError } from "@/components/tasks/mutation-error";
import { TaskStatusBadge } from "@/components/tasks/task-status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDueDate, getStatusLabel } from "@/features/tasks/utils";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/features/tasks/types";
import { useTasks } from "@/features/tasks/task-provider";
import { useTaskPermissions } from "@/features/tasks/use-task-permissions";
import { cn } from "@/lib/utils";

type TaskCardProps = {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const { changeTaskStatus } = useTasks();
  const { canEdit, canChangeStatus, canComplete, canDelete } =
    useTaskPermissions();
  const isDone = task.status === "done";
  const showActionsMenu = canEdit || canDelete;
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState<TaskStatus | null>(null);
  const statusLockRef = useRef(false);

  async function applyStatusChange(nextStatus: TaskStatus) {
    if (statusLockRef.current || nextStatus === task.status) {
      return;
    }

    statusLockRef.current = true;
    setIsUpdatingStatus(true);
    setPendingStatus(nextStatus);
    setStatusError(null);

    try {
      const result = await changeTaskStatus(
        task.id,
        task.workspace,
        nextStatus
      );

      if (!result.ok) {
        setStatusError(
          result.message ??
            (result.reason === "permission"
              ? "You do not have permission to change task status."
              : "Couldn't update status. Please try again.")
        );
        return;
      }

      setPendingStatus(null);
    } finally {
      statusLockRef.current = false;
      setIsUpdatingStatus(false);
    }
  }

  function handleStatusChange(value: string) {
    if (!TASK_STATUSES.includes(value as TaskStatus)) {
      return;
    }

    void applyStatusChange(value as TaskStatus);
  }

  return (
    <article
      className={cn(
        "rounded-xl border border-border/80 bg-card px-4 py-3.5 shadow-sm transition-colors",
        "hover:border-border hover:bg-card/95",
        isUpdatingStatus && "opacity-90"
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1 space-y-1.5">
          <h3 className="text-[0.95rem] font-medium leading-snug text-foreground">
            {task.title}
          </h3>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              <span className="sr-only">Due </span>
              {formatDueDate(task.dueDate)}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5 self-start">
          {canChangeStatus ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={isUpdatingStatus}
                render={
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-1.5"
                    aria-label={`Change status for ${task.title}`}
                    disabled={isUpdatingStatus}
                  />
                }
              >
                {isUpdatingStatus ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Loader2
                      className="size-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    Updating…
                  </span>
                ) : (
                  <TaskStatusBadge status={task.status} />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuRadioGroup
                  value={task.status}
                  onValueChange={handleStatusChange}
                >
                  {TASK_STATUSES.map((status) => (
                    <DropdownMenuRadioItem key={status} value={status}>
                      {getStatusLabel(status)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <TaskStatusBadge status={task.status} />
          )}

          {canComplete && !isDone ? (
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={`Mark ${task.title} as done`}
              disabled={isUpdatingStatus}
              onClick={() => {
                void applyStatusChange("done");
              }}
            >
              {isUpdatingStatus && pendingStatus === "done" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="size-4" aria-hidden="true" />
              )}
            </Button>
          ) : null}

          {showActionsMenu ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={isUpdatingStatus}
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`More actions for ${task.title}`}
                    disabled={isUpdatingStatus}
                  />
                }
              >
                <MoreHorizontal className="size-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                {canEdit ? (
                  <DropdownMenuItem onClick={() => onEdit(task)}>
                    <Pencil className="size-4" aria-hidden="true" />
                    Edit
                  </DropdownMenuItem>
                ) : null}
                {canDelete ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => onDelete(task)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Delete
                  </DropdownMenuItem>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      </div>

      {statusError ? (
        <div className="mt-3">
          <MutationError
            message={statusError}
            onRetry={() => {
              if (pendingStatus) {
                void applyStatusChange(pendingStatus);
              }
            }}
            isRetrying={isUpdatingStatus}
          />
        </div>
      ) : null}
    </article>
  );
}
