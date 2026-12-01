"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { TeamRole, WorkspaceId } from "@/features/tasks/types";

type WorkspaceContextValue = {
  workspace: WorkspaceId;
  setWorkspace: (workspace: WorkspaceId) => void;
  role: TeamRole;
  setRole: (role: TeamRole) => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

type WorkspaceProviderProps = {
  children: ReactNode;
};

export function WorkspaceProvider({ children }: WorkspaceProviderProps) {
  const [workspace, setWorkspace] = useState<WorkspaceId>("personal");
  const [role, setRole] = useState<TeamRole>("member");

  return (
    <WorkspaceContext.Provider
      value={{ workspace, setWorkspace, role, setRole }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }

  return context;
}
