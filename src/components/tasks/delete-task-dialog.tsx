"use client";

import { Loader2 } from "lucide-react";
import { useRef, useState } from "react";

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
import type { Task } from "@/features/tasks/types";
import { useTasks } from "@/features/tasks/task-provider";

type DeleteTaskDialogProps = {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DeleteTaskDialog({
  task,
  open,
  onOpenChange,
}: DeleteTaskDialogProps) {
  const { deleteTask } = useTasks();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deleteLockRef = useRef(false);

  async function handleDelete() {
    if (!task || deleteLockRef.current) {
      return;
    }

    deleteLockRef.current = true;
    setIsDeleting(true);
    setError(null);

    try {
      const result = await deleteTask(task.id, task.workspace);

      if (!result.ok) {
        setError(
          result.message ??
            (result.reason === "permission"
              ? "You do not have permission to delete tasks."
              : "Couldn't delete the task. Please try again.")
        );
        return;
      }

      onOpenChange(false);
    } finally {
      deleteLockRef.current = false;
      setIsDeleting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isDeleting) {
          return;
        }

        if (!nextOpen) {
          setError(null);
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Delete task</DialogTitle>
          <DialogDescription>
            {task ? (
              <>
                Delete{" "}
                <span className="font-medium text-foreground">{task.title}</span>
                ? This action cannot be undone.
              </>
            ) : (
              "This action cannot be undone."
            )}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <MutationError
            message={error}
            onRetry={() => {
              void handleDelete();
            }}
            isRetrying={isDeleting}
          />
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              void handleDelete();
            }}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2
                  className="animate-spin"
                  data-icon="inline-start"
                  aria-hidden="true"
                />
                Deleting…
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
