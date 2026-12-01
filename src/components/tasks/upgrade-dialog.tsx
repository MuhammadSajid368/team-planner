"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TASK_LIMIT } from "@/features/tasks/types";

type UpgradeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function UpgradeDialog({ open, onOpenChange }: UpgradeDialogProps) {
  const [showMockMessage, setShowMockMessage] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setShowMockMessage(false);
    }
    onOpenChange(nextOpen);
  }

  function handleUpgrade() {
    setShowMockMessage(true);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <Sparkles className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle>You&apos;ve reached your task limit</DialogTitle>
          <DialogDescription>
            This workspace is limited to {TASK_LIMIT} tasks on the current plan.
            Upgrade to add more tasks and keep everything organized.
          </DialogDescription>
        </DialogHeader>

        {showMockMessage ? (
          <p
            className="rounded-lg border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground"
            role="status"
          >
            Upgrade is a mock action for this assessment. No plan was changed.
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            Maybe later
          </Button>
          <Button type="button" onClick={handleUpgrade}>
            Upgrade plan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
