"use client";

import { Loader2 } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";

import { MutationError } from "@/components/tasks/mutation-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getTaskFormErrors,
  taskFormSchema,
  type TaskFormFieldErrors,
  type TaskFormValues,
} from "@/features/tasks/schema";
import { getStatusLabel } from "@/features/tasks/utils";
import { TASK_STATUSES, type Task, type TaskStatus } from "@/features/tasks/types";
import { useTasks } from "@/features/tasks/task-provider";
import { useWorkspace } from "@/features/workspace/workspace-provider";

type TaskFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  onLimitReached?: () => void;
};

function getInitialValues(task: Task | null | undefined): TaskFormValues {
  if (task) {
    return {
      title: task.title,
      dueDate: task.dueDate,
      status: task.status,
    };
  }

  return {
    title: "",
    dueDate: "",
    status: "todo",
  };
}

export function TaskFormDialog({
  open,
  onOpenChange,
  task = null,
  onLimitReached,
}: TaskFormDialogProps) {
  const formId = useId();
  const titleId = `${formId}-title`;
  const dueDateId = `${formId}-due-date`;
  const statusId = `${formId}-status`;

  const { workspace } = useWorkspace();
  const { createTask, updateTask } = useTasks();

  const [values, setValues] = useState<TaskFormValues>(() =>
    getInitialValues(task)
  );
  const [errors, setErrors] = useState<TaskFormFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);
  const isEditing = task !== null;

  function updateField<K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K]
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setFormError(null);
  }

  async function submitValidated(parsed: TaskFormValues) {
    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setFormError(null);

    try {
      if (task) {
        const result = await updateTask(task.id, task.workspace, parsed);

        if (!result.ok) {
          setFormError(
            result.message ??
              (result.reason === "permission"
                ? "You do not have permission to edit tasks."
                : "Couldn't save changes. Please try again.")
          );
          return;
        }
      } else {
        const result = await createTask(workspace, parsed);

        if (!result.ok) {
          if (result.reason === "limit") {
            onLimitReached?.();
            return;
          }

          setFormError(
            result.message ??
              (result.reason === "permission"
                ? "You do not have permission to create tasks."
                : "Couldn't create the task. Please try again.")
          );
          return;
        }
      }

      onOpenChange(false);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = taskFormSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(getTaskFormErrors(parsed.error));
      return;
    }

    await submitValidated(parsed.data);
  }

  async function handleRetry() {
    const parsed = taskFormSchema.safeParse(values);

    if (!parsed.success) {
      setErrors(getTaskFormErrors(parsed.error));
      return;
    }

    await submitValidated(parsed.data);
  }

  const titleErrorId = errors.title ? `${titleId}-error` : undefined;
  const dueDateErrorId = errors.dueDate ? `${dueDateId}-error` : undefined;
  const statusErrorId = errors.status ? `${statusId}-error` : undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isSubmitting) {
          return;
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit task" : "Add task"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the title, due date, or status for this task."
              : "Create a task in the currently selected workspace."}
          </DialogDescription>
        </DialogHeader>

        <form className="grid gap-3 py-1" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-1.5">
            <Label htmlFor={titleId}>Title</Label>
            <Input
              id={titleId}
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="What needs to be done?"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={titleErrorId}
              autoFocus
              disabled={isSubmitting}
            />
            {errors.title ? (
              <p id={titleErrorId} className="text-xs text-destructive">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={dueDateId}>Due date</Label>
            <Input
              id={dueDateId}
              type="date"
              value={values.dueDate}
              onChange={(event) => updateField("dueDate", event.target.value)}
              aria-invalid={Boolean(errors.dueDate)}
              aria-describedby={dueDateErrorId}
              disabled={isSubmitting}
            />
            {errors.dueDate ? (
              <p id={dueDateErrorId} className="text-xs text-destructive">
                {errors.dueDate}
              </p>
            ) : null}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor={statusId}>Status</Label>
            <Select
              value={values.status}
              disabled={isSubmitting}
              onValueChange={(value) => {
                if (value && TASK_STATUSES.includes(value as TaskStatus)) {
                  updateField("status", value as TaskStatus);
                }
              }}
            >
              <SelectTrigger
                id={statusId}
                className="w-full"
                aria-invalid={Boolean(errors.status)}
                aria-describedby={statusErrorId}
              >
                <SelectValue>{getStatusLabel(values.status)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {TASK_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {getStatusLabel(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status ? (
              <p id={statusErrorId} className="text-xs text-destructive">
                {errors.status}
              </p>
            ) : null}
          </div>

          {formError ? (
            <MutationError
              message={formError}
              onRetry={() => {
                void handleRetry();
              }}
              isRetrying={isSubmitting}
            />
          ) : null}

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2
                    className="animate-spin"
                    data-icon="inline-start"
                    aria-hidden="true"
                  />
                  {isEditing ? "Saving…" : "Creating…"}
                </>
              ) : isEditing ? (
                "Save changes"
              ) : (
                "Create task"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
