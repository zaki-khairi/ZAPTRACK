
export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "DONE";

export type TaskPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH";

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  position: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormValues {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

export type TaskDropPosition = "before" | "after";

export type TaskMoveHandler = (
  taskId: string,
  targetStatus: TaskStatus,
  targetTaskId?: string,
  placement?: TaskDropPosition
) => void;

export type ProjectActivityType =
  | "TASK_CREATED"
  | "TASK_UPDATED"
  | "TASK_STATUS_CHANGED"
  | "TASK_DELETED";

export interface ProjectActivity {
  id: string;
  projectId: string;
  taskTitle: string;
  type: ProjectActivityType;
  description: string;
  createdAt: string;
}
