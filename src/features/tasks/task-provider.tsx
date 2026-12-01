"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { fakeApi } from "@/features/tasks/api/fake-api";
import { getErrorMessage } from "@/features/tasks/api/api-error";
import {
  mutationFailure,
  mutationSuccess,
  type CreateTaskResult,
  type TaskMutationResult,
} from "@/features/tasks/mutation-result";
import {
  canChangeTaskStatus,
  canCompleteTask,
  canCreateTask,
  canDeleteTask,
  canEditTask,
  isAtTaskLimit,
} from "@/features/tasks/permissions";
import type {
  Task,
  TaskInput,
  TaskStatus,
  TasksByWorkspace,
  WorkspaceId,
} from "@/features/tasks/types";
import { WORKSPACES } from "@/features/tasks/types";
import { useWorkspace } from "@/features/workspace/workspace-provider";

export type WorkspaceLoadStatus = "idle" | "loading" | "ready" | "error";

export type WorkspaceLoadState = {
  status: WorkspaceLoadStatus;
  error: string | null;
};

type TaskContextValue = {
  getTasks: (workspace: WorkspaceId) => Task[];
  getLoadState: (workspace: WorkspaceId) => WorkspaceLoadState;
  loadWorkspace: (workspace: WorkspaceId) => Promise<void>;
  retryLoadWorkspace: (workspace: WorkspaceId) => Promise<void>;
  createTask: (workspace: WorkspaceId, input: TaskInput) => Promise<CreateTaskResult>;
  updateTask: (
    taskId: string,
    workspace: WorkspaceId,
    input: TaskInput
  ) => Promise<TaskMutationResult>;
  changeTaskStatus: (
    taskId: string,
    workspace: WorkspaceId,
    status: TaskStatus
  ) => Promise<TaskMutationResult>;
  deleteTask: (
    taskId: string,
    workspace: WorkspaceId
  ) => Promise<TaskMutationResult>;
};

const emptyTasks: TasksByWorkspace = {
  personal: [],
  team: [],
};

const initialLoadState: Record<WorkspaceId, WorkspaceLoadState> = {
  personal: { status: "idle", error: null },
  team: { status: "idle", error: null },
};

const TaskContext = createContext<TaskContextValue | null>(null);

type TaskProviderProps = {
  children: ReactNode;
};

export function TaskProvider({ children }: TaskProviderProps) {
  const { role } = useWorkspace();
  const [tasksByWorkspace, setTasksByWorkspace] =
    useState<TasksByWorkspace>(emptyTasks);
  const [loadStateByWorkspace, setLoadStateByWorkspace] =
    useState<Record<WorkspaceId, WorkspaceLoadState>>(initialLoadState);

  const requestIdsRef = useRef<Record<WorkspaceId, number>>({
    personal: 0,
    team: 0,
  });
  const tasksRef = useRef(tasksByWorkspace);
  tasksRef.current = tasksByWorkspace;

  const getTasks = (workspace: WorkspaceId): Task[] =>
    tasksByWorkspace[workspace];

  const getLoadState = (workspace: WorkspaceId): WorkspaceLoadState =>
    loadStateByWorkspace[workspace];

  const loadWorkspace = async (workspace: WorkspaceId): Promise<void> => {
    const requestId = requestIdsRef.current[workspace] + 1;
    requestIdsRef.current[workspace] = requestId;

    setLoadStateByWorkspace((previous) => ({
      ...previous,
      [workspace]: { status: "loading", error: null },
    }));

    try {
      const tasks = await fakeApi.getTasks(workspace);

      if (requestIdsRef.current[workspace] !== requestId) {
        return;
      }

      setTasksByWorkspace((previous) => ({
        ...previous,
        [workspace]: tasks,
      }));
      setLoadStateByWorkspace((previous) => ({
        ...previous,
        [workspace]: { status: "ready", error: null },
      }));
    } catch (error) {
      if (requestIdsRef.current[workspace] !== requestId) {
        return;
      }

      setLoadStateByWorkspace((previous) => ({
        ...previous,
        [workspace]: {
          status: "error",
          error: getErrorMessage(error),
        },
      }));
    }
  };

  const retryLoadWorkspace = async (workspace: WorkspaceId): Promise<void> => {
    await loadWorkspace(workspace);
  };

  useEffect(() => {
    void Promise.all(WORKSPACES.map((workspace) => loadWorkspace(workspace)));
  }, []);

  const createTask = async (
    workspace: WorkspaceId,
    input: TaskInput
  ): Promise<CreateTaskResult> => {
    if (!canCreateTask(workspace, role)) {
      return mutationFailure("permission", "You do not have permission to create tasks.");
    }

    if (isAtTaskLimit(tasksRef.current[workspace].length)) {
      return mutationFailure("limit", "This workspace has reached its task limit.");
    }

    try {
      const task = await fakeApi.createTask(workspace, input);

      setTasksByWorkspace((previous) => ({
        ...previous,
        [workspace]: [...previous[workspace], task],
      }));

      return mutationSuccess(task);
    } catch (error) {
      return mutationFailure("api", getErrorMessage(error));
    }
  };

  const updateTask = async (
    taskId: string,
    workspace: WorkspaceId,
    input: TaskInput
  ): Promise<TaskMutationResult> => {
    if (!canEditTask(workspace, role)) {
      return mutationFailure("permission", "You do not have permission to edit tasks.");
    }

    try {
      const updated = await fakeApi.updateTask(workspace, taskId, input);

      setTasksByWorkspace((previous) => ({
        ...previous,
        [workspace]: previous[workspace].map((task) =>
          task.id === taskId ? updated : task
        ),
      }));

      return mutationSuccess();
    } catch (error) {
      return mutationFailure("api", getErrorMessage(error));
    }
  };

  const changeTaskStatus = async (
    taskId: string,
    workspace: WorkspaceId,
    status: TaskStatus
  ): Promise<TaskMutationResult> => {
    const allowed =
      status === "done"
        ? canCompleteTask(workspace, role) ||
          canChangeTaskStatus(workspace, role)
        : canChangeTaskStatus(workspace, role);

    if (!allowed) {
      return mutationFailure(
        "permission",
        "You do not have permission to change task status."
      );
    }

    try {
      const updated = await fakeApi.changeTaskStatus(workspace, taskId, status);

      setTasksByWorkspace((previous) => ({
        ...previous,
        [workspace]: previous[workspace].map((task) =>
          task.id === taskId ? updated : task
        ),
      }));

      return mutationSuccess();
    } catch (error) {
      return mutationFailure("api", getErrorMessage(error));
    }
  };

  const deleteTask = async (
    taskId: string,
    workspace: WorkspaceId
  ): Promise<TaskMutationResult> => {
    if (!canDeleteTask(workspace, role)) {
      return mutationFailure(
        "permission",
        "You do not have permission to delete tasks."
      );
    }

    try {
      await fakeApi.deleteTask(workspace, taskId);

      setTasksByWorkspace((previous) => ({
        ...previous,
        [workspace]: previous[workspace].filter((task) => task.id !== taskId),
      }));

      return mutationSuccess();
    } catch (error) {
      return mutationFailure("api", getErrorMessage(error));
    }
  };

  return (
    <TaskContext.Provider
      value={{
        getTasks,
        getLoadState,
        loadWorkspace,
        retryLoadWorkspace,
        createTask,
        updateTask,
        changeTaskStatus,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error("useTasks must be used within TaskProvider");
  }

  return context;
}
