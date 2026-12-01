import { ApiError } from "@/features/tasks/api/api-error";
import { fakeBackend } from "@/features/tasks/api/fake-backend";
import type {
  Task,
  TaskInput,
  TaskStatus,
  WorkspaceId,
} from "@/features/tasks/types";

const REQUEST_DELAY_MS = 1000;
const FAILURE_RATE = 0.2;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function simulateRequest<T>(operation: () => T): Promise<T> {
  await delay(REQUEST_DELAY_MS);

  if (Math.random() < FAILURE_RATE) {
    throw new ApiError();
  }

  return operation();
}

export const fakeApi = {
  getTasks(workspace: WorkspaceId): Promise<Task[]> {
    return simulateRequest(() => fakeBackend.getTasks(workspace));
  },

  createTask(workspace: WorkspaceId, input: TaskInput): Promise<Task> {
    return simulateRequest(() => fakeBackend.createTask(workspace, input));
  },

  updateTask(
    workspace: WorkspaceId,
    taskId: string,
    input: TaskInput
  ): Promise<Task> {
    return simulateRequest(() =>
      fakeBackend.updateTask(workspace, taskId, input)
    );
  },

  changeTaskStatus(
    workspace: WorkspaceId,
    taskId: string,
    status: TaskStatus
  ): Promise<Task> {
    return simulateRequest(() =>
      fakeBackend.changeTaskStatus(workspace, taskId, status)
    );
  },

  deleteTask(workspace: WorkspaceId, taskId: string): Promise<void> {
    return simulateRequest(() => {
      fakeBackend.deleteTask(workspace, taskId);
    });
  },
};
