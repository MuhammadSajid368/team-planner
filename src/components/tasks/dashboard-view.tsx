"use client";

import { useState } from "react";

import { DeleteTaskDialog } from "@/components/tasks/delete-task-dialog";
import { DashboardHeader } from "@/components/tasks/dashboard-header";
import { MutationError } from "@/components/tasks/mutation-error";
import { TaskFormDialog } from "@/components/tasks/task-form-dialog";
import { TaskList } from "@/components/tasks/task-list";
import { TaskListSkeleton } from "@/components/tasks/task-list-skeleton";
import { TaskSummary } from "@/components/tasks/task-summary";
import { UpgradeDialog } from "@/components/tasks/upgrade-dialog";
import { WorkspaceErrorState } from "@/components/tasks/workspace-error-state";
import { useTasks } from "@/features/tasks/task-provider";
import { useTaskPermissions } from "@/features/tasks/use-task-permissions";
import { summarizeTasks } from "@/features/tasks/utils";
import type { Task } from "@/features/tasks/types";
import { useWorkspace } from "@/features/workspace/workspace-provider";

const workspaceLabels = {
  personal: "Personal",
  team: "Team",
} as const;

type FormDialogState = {
  open: boolean;
  task: Task | null;
};

export function DashboardView() {
  const { workspace } = useWorkspace();
  const { getTasks, getLoadState, retryLoadWorkspace } = useTasks();
  const permissions = useTaskPermissions();

  const [formDialog, setFormDialog] = useState<FormDialogState>({
    open: false,
    task: null,
  });
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [dialogWorkspace, setDialogWorkspace] = useState(workspace);
  const [isRetryingLoad, setIsRetryingLoad] = useState(false);

  if (dialogWorkspace !== workspace) {
    setDialogWorkspace(workspace);
    if (formDialog.open || taskToDelete !== null || upgradeOpen) {
      setFormDialog({ open: false, task: null });
      setTaskToDelete(null);
      setUpgradeOpen(false);
    }
  }

  const loadState = getLoadState(workspace);
  const tasks = getTasks(workspace);
  const isLoading =
    loadState.status === "idle" || loadState.status === "loading";
  const isError = loadState.status === "error";
  const isReady = loadState.status === "ready";
  const summary = summarizeTasks(tasks);
  const workspaceLabel = workspaceLabels[workspace];
  const formDialogKey = formDialog.task?.id ?? `create-${workspace}`;
  const showCachedTasksOnError = isError && tasks.length > 0;

  async function handleRetryLoad() {
    setIsRetryingLoad(true);
    try {
      await retryLoadWorkspace(workspace);
    } finally {
      setIsRetryingLoad(false);
    }
  }

  function openCreateDialog() {
    if (!permissions.canCreate) {
      return;
    }

    if (permissions.atLimit) {
      setUpgradeOpen(true);
      return;
    }

    setFormDialog({ open: true, task: null });
  }

  function openEditDialog(task: Task) {
    if (!permissions.canEdit) {
      return;
    }

    setFormDialog({ open: true, task });
  }

  function openDeleteDialog(task: Task) {
    if (!permissions.canDelete) {
      return;
    }

    setTaskToDelete(task);
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <DashboardHeader
        workspace={workspace}
        taskCount={isReady || showCachedTasksOnError ? tasks.length : 0}
        canCreate={permissions.canCreate}
        isGuestView={permissions.isGuestView}
        onAddTask={openCreateDialog}
      />

      {isLoading ? (
        <TaskListSkeleton />
      ) : isError && !showCachedTasksOnError ? (
        <WorkspaceErrorState
          message={
            loadState.error ?? "Something went wrong. Please try again."
          }
          onRetry={() => {
            void handleRetryLoad();
          }}
          isRetrying={isRetryingLoad}
        />
      ) : (
        <>
          {isError && showCachedTasksOnError ? (
            <MutationError
              message={
                loadState.error ??
                "Couldn't refresh tasks. Showing the last loaded data."
              }
              onRetry={() => {
                void handleRetryLoad();
              }}
              isRetrying={isRetryingLoad}
            />
          ) : null}

          <TaskSummary summary={summary} />

          <section aria-labelledby="task-list-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="task-list-heading"
                className="text-sm font-semibold tracking-tight text-foreground"
              >
                Tasks
              </h2>
              <p className="text-xs text-muted-foreground">
                Showing {workspaceLabel.toLowerCase()} workspace
              </p>
            </div>

            <TaskList
              tasks={tasks}
              workspaceLabel={workspaceLabel}
              canCreate={permissions.canCreate}
              onAddTask={openCreateDialog}
              onEditTask={openEditDialog}
              onDeleteTask={openDeleteDialog}
            />
          </section>
        </>
      )}

      {formDialog.open ? (
        <TaskFormDialog
          key={formDialogKey}
          open={formDialog.open}
          task={formDialog.task}
          onOpenChange={(open) => {
            setFormDialog((previous) => ({
              open,
              task: open ? previous.task : null,
            }));
          }}
          onLimitReached={() => {
            setFormDialog({ open: false, task: null });
            setUpgradeOpen(true);
          }}
        />
      ) : null}

      <DeleteTaskDialog
        task={taskToDelete}
        open={taskToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTaskToDelete(null);
          }
        }}
      />

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
    </div>
  );
}
