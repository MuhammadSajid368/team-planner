import { z } from "zod";

import { TASK_STATUSES, WORKSPACES } from "@/features/tasks/types";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidCalendarDate(value: string): boolean {
  const [year, month, day] = value.split("-").map(Number);

  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day)
  ) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isValidTimestamp(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

const dueDateSchema = z
  .string()
  .regex(ISO_DATE_PATTERN, "Enter a valid due date")
  .refine(isValidCalendarDate, "Enter a valid due date");

const taskStatusSchema = z.enum(TASK_STATUSES, {
  error: "Select a status",
});

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required"),
  dueDate: dueDateSchema,
  status: taskStatusSchema,
});

export const persistedTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  dueDate: dueDateSchema,
  status: taskStatusSchema,
  workspace: z.enum(WORKSPACES),
  createdAt: z.string().refine(isValidTimestamp, "Invalid createdAt"),
  updatedAt: z.string().refine(isValidTimestamp, "Invalid updatedAt"),
});

export const persistedTasksEnvelopeSchema = z.object({
  version: z.literal(1),
  tasks: z.object({
    personal: z.array(persistedTaskSchema),
    team: z.array(persistedTaskSchema),
  }),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export type TaskFormFieldErrors = Partial<Record<keyof TaskFormValues, string>>;

export function getTaskFormErrors(
  error: z.ZodError
): TaskFormFieldErrors {
  const fieldErrors: TaskFormFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (
      (field === "title" || field === "dueDate" || field === "status") &&
      fieldErrors[field] === undefined
    ) {
      fieldErrors[field] = issue.message;
    }
  }

  return fieldErrors;
}
