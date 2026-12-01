import type { Task } from "@/features/tasks/types";

export type TaskMutationDenialReason = "permission" | "limit" | "api";

export type TaskMutationSuccess<T = undefined> = {
  ok: true;
  data: T;
};

export type TaskMutationFailure = {
  ok: false;
  reason: TaskMutationDenialReason;
  message?: string;
};

export type TaskMutationResult<T = undefined> =
  | TaskMutationSuccess<T>
  | TaskMutationFailure;

export function mutationSuccess(): TaskMutationSuccess;
export function mutationSuccess<T>(data: T): TaskMutationSuccess<T>;
export function mutationSuccess<T>(
  data?: T
): TaskMutationSuccess<T | undefined> {
  return { ok: true, data };
}

export function mutationFailure(
  reason: TaskMutationDenialReason,
  message?: string
): TaskMutationFailure {
  return { ok: false, reason, message };
}

export type CreateTaskResult = TaskMutationResult<Task>;
