import { persistedTasksEnvelopeSchema } from "@/features/tasks/schema";
import type { Task, TasksByWorkspace, WorkspaceId } from "@/features/tasks/types";

export const TASKS_STORAGE_KEY = "team-planner:tasks";
export const TASKS_STORAGE_VERSION = 1 as const;

type PersistedTasksEnvelope = {
  version: typeof TASKS_STORAGE_VERSION;
  tasks: TasksByWorkspace;
};

function canUseLocalStorage(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const probeKey = "__team_planner_storage_probe__";
    window.localStorage.setItem(probeKey, "1");
    window.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function cloneTasks(source: TasksByWorkspace): TasksByWorkspace {
  return {
    personal: source.personal.map((task) => ({ ...task })),
    team: source.team.map((task) => ({ ...task })),
  };
}

function filterWorkspaceTasks(
  tasks: Task[],
  workspace: WorkspaceId
): Task[] {
  return tasks
    .filter((task) => task.workspace === workspace)
    .map((task) => ({ ...task }));
}

function normalizeTasksByWorkspace(tasks: TasksByWorkspace): TasksByWorkspace {
  return {
    personal: filterWorkspaceTasks(tasks.personal, "personal"),
    team: filterWorkspaceTasks(tasks.team, "team"),
  };
}

export function loadPersistedTasks(): TasksByWorkspace | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);

    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    const result = persistedTasksEnvelopeSchema.safeParse(parsed);

    if (!result.success) {
      return null;
    }

    return normalizeTasksByWorkspace(result.data.tasks);
  } catch {
    return null;
  }
}

export function savePersistedTasks(tasks: TasksByWorkspace): void {
  if (!canUseLocalStorage()) {
    return;
  }

  const envelope: PersistedTasksEnvelope = {
    version: TASKS_STORAGE_VERSION,
    tasks: normalizeTasksByWorkspace(tasks),
  };

  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Ignore quota / availability errors; in-memory state remains authoritative.
  }
}
