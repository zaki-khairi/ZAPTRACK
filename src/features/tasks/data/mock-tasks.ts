
import type { Task } from "../types/task";

function getDateAfter(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const now = Date.now();

export const mockTasks: Task[] = [
  {
    id: "task-001",
    projectId: "project-002",
    title: "Setup React Project",
    description: "Initialize the frontend application.",
    status: "DONE",
    priority: "HIGH",
    position: 0,
    dueDate: null,
    createdAt: new Date(now - 7 * 86400000).toISOString(),
    updatedAt: new Date(now - 5 * 86400000).toISOString(),
  },
  {
    id: "task-002",
    projectId: "project-002",
    title: "Create Dashboard UI",
    description: "Build dashboard components and layout.",
    status: "DONE",
    priority: "HIGH",
    position: 1,
    dueDate: null,
    createdAt: new Date(now - 6 * 86400000).toISOString(),
    updatedAt: new Date(now - 3 * 86400000).toISOString(),
  },
  {
    id: "task-003",
    projectId: "project-002",
    title: "Implement Project Management",
    description: "Build project CRUD functionality.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    position: 0,
    dueDate: getDateAfter(2),
    createdAt: new Date(now - 3 * 86400000).toISOString(),
    updatedAt: new Date(now).toISOString(),
  },
  {
    id: "task-004",
    projectId: "project-002",
    title: "Implement Kanban Board",
    description: "Build native drag and drop functionality.",
    status: "TODO",
    priority: "MEDIUM",
    position: 0,
    dueDate: getDateAfter(5),
    createdAt: new Date(now - 2 * 86400000).toISOString(),
    updatedAt: new Date(now - 2 * 86400000).toISOString(),
  },
  {
    id: "task-005",
    projectId: "project-002",
    title: "Implement Authentication",
    description: "Create login and registration functionality.",
    status: "IN_REVIEW",
    priority: "HIGH",
    position: 0,
    dueDate: getDateAfter(3),
    createdAt: new Date(now - 86400000).toISOString(),
    updatedAt: new Date(now).toISOString(),
  },
  {
    id: "task-006",
    projectId: "project-001",
    title: "Create Wireframe",
    description: "Prepare the initial website wireframe.",
    status: "DONE",
    priority: "MEDIUM",
    position: 0,
    dueDate: null,
    createdAt: new Date(now - 5 * 86400000).toISOString(),
    updatedAt: new Date(now - 4 * 86400000).toISOString(),
  },
  {
    id: "task-007",
    projectId: "project-001",
    title: "Build Landing Page",
    description: "Implement responsive landing page.",
    status: "IN_PROGRESS",
    priority: "HIGH",
    position: 0,
    dueDate: getDateAfter(4),
    createdAt: new Date(now - 2 * 86400000).toISOString(),
    updatedAt: new Date(now).toISOString(),
  },
  {
    id: "task-008",
    projectId: "project-003",
    title: "Implement Mobile Navigation",
    description: "Create navigation for the mobile application.",
    status: "DONE",
    priority: "HIGH",
    position: 0,
    dueDate: null,
    createdAt: new Date(now - 4 * 86400000).toISOString(),
    updatedAt: new Date(now - 2 * 86400000).toISOString(),
  },
];
