import type { Task, TaskStatus, TaskSummaryCounts } from "@/features/tasks/types";

const dueDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  doing: "Doing",
  done: "Done",
};

export function getStatusLabel(status: TaskStatus): string {
  return STATUS_LABELS[status];
}

export function formatDueDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);

  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    Number.isNaN(year) ||
    Number.isNaN(month) ||
    Number.isNaN(day)
  ) {
    return isoDate;
  }

  return dueDateFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

export function summarizeTasks(tasks: Task[]): TaskSummaryCounts {
  return tasks.reduce<TaskSummaryCounts>(
    (counts, task) => {
      counts.total += 1;
      counts[task.status] += 1;
      return counts;
    },
    { total: 0, todo: 0, doing: 0, done: 0 }
  );
}
