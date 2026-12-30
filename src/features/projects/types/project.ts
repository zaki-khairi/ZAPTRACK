
export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export interface Project {
  id: string;
  ownerId: string;

  name: string;
  description: string;
  color: string;
  status: ProjectStatus;

  totalTasks: number;
  completedTasks: number;

  createdAt: string;
  updatedAt: string;
}

export type ProjectFormValues = Pick<
  Project,
  "name" | "description" | "color"
>;

export type ProjectView = "grid" | "list";

export type ProjectFilter = "ALL" | ProjectStatus;

export type ProjectSort =
  | "recent"
  | "name"
  | "progress";
