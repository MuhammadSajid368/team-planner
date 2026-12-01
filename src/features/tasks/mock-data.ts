import type { Task, TasksByWorkspace } from "@/features/tasks/types";

export const personalTasks: Task[] = [
  {
    id: "personal-1",
    title: "Draft Q2 product brief",
    dueDate: "2026-12-04",
    status: "doing",
    workspace: "personal",
    createdAt: "2026-11-20T09:00:00.000Z",
    updatedAt: "2026-11-28T14:20:00.000Z",
  },
  {
    id: "personal-2",
    title: "Review design critique notes",
    dueDate: "2026-12-10",
    status: "todo",
    workspace: "personal",
    createdAt: "2026-11-22T11:15:00.000Z",
    updatedAt: "2026-11-22T11:15:00.000Z",
  },
  {
    id: "personal-3",
    title: "Schedule dentist appointment",
    dueDate: "2026-11-26",
    status: "todo",
    workspace: "personal",
    createdAt: "2026-11-10T08:30:00.000Z",
    updatedAt: "2026-11-18T16:05:00.000Z",
  },
  {
    id: "personal-4",
    title: "Submit expense report",
    dueDate: "2026-11-28",
    status: "done",
    workspace: "personal",
    createdAt: "2026-11-12T10:00:00.000Z",
    updatedAt: "2026-11-28T17:40:00.000Z",
  },
];

export const teamTasks: Task[] = [
  {
    id: "team-1",
    title: "Finalize onboarding checklist",
    dueDate: "2026-12-03",
    status: "doing",
    workspace: "team",
    createdAt: "2026-11-18T13:00:00.000Z",
    updatedAt: "2026-11-29T09:45:00.000Z",
  },
  {
    id: "team-2",
    title: "Prepare sprint demo agenda",
    dueDate: "2026-12-08",
    status: "todo",
    workspace: "team",
    createdAt: "2026-11-24T15:20:00.000Z",
    updatedAt: "2026-11-24T15:20:00.000Z",
  },
  {
    id: "team-3",
    title: "Update shared component docs",
    dueDate: "2026-11-25",
    status: "todo",
    workspace: "team",
    createdAt: "2026-11-08T12:10:00.000Z",
    updatedAt: "2026-11-15T18:00:00.000Z",
  },
  {
    id: "team-4",
    title: "Ship accessibility audit fixes",
    dueDate: "2026-11-27",
    status: "done",
    workspace: "team",
    createdAt: "2026-11-05T09:30:00.000Z",
    updatedAt: "2026-11-27T19:15:00.000Z",
  },
];

export const initialTasksByWorkspace: TasksByWorkspace = {
  personal: personalTasks,
  team: teamTasks,
};
