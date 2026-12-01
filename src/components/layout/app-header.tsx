"use client";

import { LayoutDashboard } from "lucide-react";

import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher";
import { RoleSelector } from "@/components/team/role-selector";
import { useWorkspace } from "@/features/workspace/workspace-provider";

export function AppHeader() {
  const { workspace } = useWorkspace();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"
            aria-hidden="true"
          >
            <LayoutDashboard className="size-4" strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-[0.95rem]">
              Team Planner
            </p>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              Plan personal and team work
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <WorkspaceSwitcher />
          {workspace === "team" ? <RoleSelector /> : null}
        </div>
      </div>
    </header>
  );
}
