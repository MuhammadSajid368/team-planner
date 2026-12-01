import {
  TASK_LIMIT,
  type TeamRole,
  type WorkspaceId,
} from "@/features/tasks/types";

export type TaskAction =
  | "create"
  | "edit"
  | "changeStatus"
  | "complete"
  | "delete";

const TEAM_PERMISSIONS: Record<TeamRole, ReadonlySet<TaskAction>> = {
  owner: new Set(["create", "edit", "changeStatus", "complete", "delete"]),
  member: new Set(["create", "edit", "changeStatus", "complete"]),
  guest: new Set(),
};

export function canPerformTaskAction(
  workspace: WorkspaceId,
  role: TeamRole,
  action: TaskAction
): boolean {
  if (workspace === "personal") {
    return true;
  }

  return TEAM_PERMISSIONS[role].has(action);
}

export function canCreateTask(workspace: WorkspaceId, role: TeamRole): boolean {
  return canPerformTaskAction(workspace, role, "create");
}

export function canEditTask(workspace: WorkspaceId, role: TeamRole): boolean {
  return canPerformTaskAction(workspace, role, "edit");
}

export function canChangeTaskStatus(
  workspace: WorkspaceId,
  role: TeamRole
): boolean {
  return canPerformTaskAction(workspace, role, "changeStatus");
}

export function canCompleteTask(
  workspace: WorkspaceId,
  role: TeamRole
): boolean {
  return canPerformTaskAction(workspace, role, "complete");
}

export function canDeleteTask(workspace: WorkspaceId, role: TeamRole): boolean {
  return canPerformTaskAction(workspace, role, "delete");
}

export function isAtTaskLimit(taskCount: number): boolean {
  return taskCount >= TASK_LIMIT;
}

export function canCreateAnotherTask(
  workspace: WorkspaceId,
  role: TeamRole,
  taskCount: number
): boolean {
  return canCreateTask(workspace, role) && !isAtTaskLimit(taskCount);
}
