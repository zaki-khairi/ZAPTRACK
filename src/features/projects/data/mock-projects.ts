
import type { Project } from "../types/project";

const now = Date.now();

export const mockProjects: Project[] = [
  {
    id: "project-001",
    name: "Website Redesign",
    description:
      "Redesign company website with a modern and responsive interface.",
    color: "#5B5FEF",
    status: "ACTIVE",
    totalTasks: 8,
    completedTasks: 6,
    createdAt: new Date(now - 10 * 86400000).toISOString(),
    updatedAt: new Date(now - 3600000).toISOString(),
    ownerId: "__DEMO_OWNER__",
  },
  {
    id: "project-002",
    name: "ZapTrack Development",
    description:
      "Develop a modern project and task management application.",
    color: "#269B72",
    status: "ACTIVE",
    totalTasks: 11,
    completedTasks: 5,
    createdAt: new Date(now - 8 * 86400000).toISOString(),
    updatedAt: new Date(now - 7200000).toISOString(),
    ownerId: "__DEMO_OWNER__",
  },
  {
    id: "project-003",
    name: "Mobile Application",
    description:
      "Build a cross-platform mobile application.",
    color: "#E59A32",
    status: "ACTIVE",
    totalTasks: 10,
    completedTasks: 9,
    createdAt: new Date(now - 20 * 86400000).toISOString(),
    updatedAt: new Date(now - 86400000).toISOString(),
    ownerId: "__DEMO_OWNER__",
  },
  {
    id: "project-004",
    name: "Portfolio Website",
    description:
      "Create a personal portfolio to showcase development projects.",
    color: "#E15D78",
    status: "ACTIVE",
    totalTasks: 8,
    completedTasks: 3,
    createdAt: new Date(now - 15 * 86400000).toISOString(),
    updatedAt: new Date(now - 172800000).toISOString(),
    ownerId: "__DEMO_OWNER__",
  },
  {
    id: "project-005",
    name: "Old Landing Page",
    description:
      "Previous landing page project.",
    color: "#2699C8",
    status: "ARCHIVED",
    totalTasks: 5,
    completedTasks: 5,
    createdAt: new Date(now - 60 * 86400000).toISOString(),
    updatedAt: new Date(now - 30 * 86400000).toISOString(),
    ownerId: "__DEMO_OWNER__",
  },
];
