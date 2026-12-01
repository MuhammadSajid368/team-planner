"use client";

import { UserRound, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { useWorkspace } from "@/features/workspace/workspace-provider";
import type { WorkspaceId } from "@/features/tasks/types";

const options: {
  id: WorkspaceId;
  label: string;
  shortLabel: string;
  icon: typeof UserRound;
}[] = [
  {
    id: "personal",
    label: "Personal",
    shortLabel: "Personal",
    icon: UserRound,
  },
  {
    id: "team",
    label: "Team",
    shortLabel: "Team",
    icon: Users,
  },
];

export function WorkspaceSwitcher() {
  const { workspace, setWorkspace } = useWorkspace();

  return (
    <div
      role="radiogroup"
      aria-label="Workspace"
      className="inline-flex rounded-lg border border-border bg-muted/70 p-0.5"
    >
      {options.map(({ id, label, shortLabel, icon: Icon }) => {
        const selected = workspace === id;

        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setWorkspace(id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              selected
                ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{shortLabel}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
