"use client";

import {
  canChangeTaskStatus,
  canCompleteTask,
  canCreateAnotherTask,
  canCreateTask,
  canDeleteTask,
  canEditTask,
  isAtTaskLimit,
} from "@/features/tasks/permissions";
import { useTasks } from "@/features/tasks/task-provider";
import { useWorkspace } from "@/features/workspace/workspace-provider";

export function useTaskPermissions() {
  const { workspace, role } = useWorkspace();
  const { getTasks, getLoadState } = useTasks();
  const loadState = getLoadState(workspace);
  const isReady = loadState.status === "ready";
  const taskCount = getTasks(workspace).length;
  const atLimit = isReady && isAtTaskLimit(taskCount);

  return {
    workspace,
    role,
    taskCount,
    atLimit,
    isReady,
    loadState,
    canCreate: isReady && canCreateTask(workspace, role),
    canCreateAnother:
      isReady && canCreateAnotherTask(workspace, role, taskCount),
    canEdit: isReady && canEditTask(workspace, role),
    canChangeStatus: isReady && canChangeTaskStatus(workspace, role),
    canComplete: isReady && canCompleteTask(workspace, role),
    canDelete: isReady && canDeleteTask(workspace, role),
    isGuestView: workspace === "team" && role === "guest",
  };
}
