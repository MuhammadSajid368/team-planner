export const TASK_LIMIT = 5;

export const TASK_STATUSES = ["todo", "doing", "done"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const WORKSPACES = ["personal", "team"] as const;
export type WorkspaceId = (typeof WORKSPACES)[number];

export const TEAM_ROLES = ["owner", "member", "guest"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export type Task = {
  id: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  workspace: WorkspaceId;
  createdAt: string;
  updatedAt: string;
};

export type TaskInput = {
  title: string;
  dueDate: string;
  status: TaskStatus;
};

export type TaskSummaryCounts = {
  total: number;
  todo: number;
  doing: number;
  done: number;
};

export type TasksByWorkspace = Record<WorkspaceId, Task[]>;
