"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TEAM_ROLES, type TeamRole } from "@/features/tasks/types";
import { useWorkspace } from "@/features/workspace/workspace-provider";

const ROLE_LABELS: Record<TeamRole, string> = {
  owner: "Owner",
  member: "Member",
  guest: "Guest",
};

export function RoleSelector() {
  const { role, setRole } = useWorkspace();

  return (
    <div className="flex items-center gap-2">
      <span
        id="team-role-label"
        className="hidden text-xs font-medium text-muted-foreground sm:inline"
      >
        Role
      </span>
      <Select
        value={role}
        onValueChange={(value) => {
          if (value && TEAM_ROLES.includes(value as TeamRole)) {
            setRole(value as TeamRole);
          }
        }}
      >
        <SelectTrigger
          size="sm"
          aria-labelledby="team-role-label"
          aria-label="Team role"
          className="min-w-[7.5rem] bg-card"
        >
          <SelectValue>{ROLE_LABELS[role]}</SelectValue>
        </SelectTrigger>
        <SelectContent align="end">
          {TEAM_ROLES.map((teamRole) => (
            <SelectItem key={teamRole} value={teamRole}>
              {ROLE_LABELS[teamRole]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
