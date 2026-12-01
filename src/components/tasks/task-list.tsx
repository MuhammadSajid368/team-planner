import { TaskCard } from "@/components/tasks/task-card";
import { TaskEmptyState } from "@/components/tasks/task-empty-state";
import type { Task } from "@/features/tasks/types";

type TaskListProps = {
  tasks: Task[];
  workspaceLabel: string;
  canCreate: boolean;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
};

export function TaskList({
  tasks,
  workspaceLabel,
  canCreate,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <TaskEmptyState
        workspaceLabel={workspaceLabel}
        onAddTask={onAddTask}
        canCreate={canCreate}
      />
    );
  }

  return (
    <ul className="flex flex-col gap-2.5" aria-label={`${workspaceLabel} tasks`}>
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskCard
            task={task}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        </li>
      ))}
    </ul>
  );
}
