import {
  cloneTasks,
  loadPersistedTasks,
  savePersistedTasks,
} from "@/features/tasks/api/task-persistence";
import { initialTasksByWorkspace } from "@/features/tasks/mock-data";
import type {
  Task,
  TaskInput,
  TaskStatus,
  TasksByWorkspace,
  WorkspaceId,
} from "@/features/tasks/types";

let store: TasksByWorkspace | null = null;
let initialized = false;

function nowIso(): string {
  return new Date().toISOString();
}

function persistStore(current: TasksByWorkspace): void {
  savePersistedTasks(current);
}

function ensureInitialized(): TasksByWorkspace {
  if (initialized && store) {
    return store;
  }

  initialized = true;

  // SSR / non-browser: keep mock seed in memory only.
  if (typeof window === "undefined") {
    store = cloneTasks(initialTasksByWorkspace);
    return store;
  }

  const persisted = loadPersistedTasks();

  if (persisted) {
    store = cloneTasks(persisted);
    return store;
  }

  store = cloneTasks(initialTasksByWorkspace);
  // Seed storage so a refresh keeps the initial datasets.
  persistStore(store);
  return store;
}

function getStore(): TasksByWorkspace {
  return ensureInitialized();
}

function commitStore(next: TasksByWorkspace): void {
  store = next;
  persistStore(next);
}

export const fakeBackend = {
  getTasks(workspace: WorkspaceId): Task[] {
    return getStore()[workspace].map((task) => ({ ...task }));
  },

  createTask(workspace: WorkspaceId, input: TaskInput): Task {
    const current = getStore();
    const timestamp = nowIso();
    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title,
      dueDate: input.dueDate,
      status: input.status,
      workspace,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    commitStore({
      ...current,
      [workspace]: [...current[workspace], task],
    });

    return { ...task };
  },

  updateTask(
    workspace: WorkspaceId,
    taskId: string,
    input: TaskInput
  ): Task {
    const current = getStore();
    const existing = current[workspace].find((task) => task.id === taskId);

    if (!existing) {
      throw new Error("Task not found.");
    }

    const updated: Task = {
      ...existing,
      title: input.title,
      dueDate: input.dueDate,
      status: input.status,
      updatedAt: nowIso(),
    };

    commitStore({
      ...current,
      [workspace]: current[workspace].map((task) =>
        task.id === taskId ? updated : task
      ),
    });

    return { ...updated };
  },

  changeTaskStatus(
    workspace: WorkspaceId,
    taskId: string,
    status: TaskStatus
  ): Task {
    const current = getStore();
    const existing = current[workspace].find((task) => task.id === taskId);

    if (!existing) {
      throw new Error("Task not found.");
    }

    const updated: Task = {
      ...existing,
      status,
      updatedAt: nowIso(),
    };

    commitStore({
      ...current,
      [workspace]: current[workspace].map((task) =>
        task.id === taskId ? updated : task
      ),
    });

    return { ...updated };
  },

  deleteTask(workspace: WorkspaceId, taskId: string): void {
    const current = getStore();
    const exists = current[workspace].some((task) => task.id === taskId);

    if (!exists) {
      throw new Error("Task not found.");
    }

    commitStore({
      ...current,
      [workspace]: current[workspace].filter((task) => task.id !== taskId),
    });
  },
};
