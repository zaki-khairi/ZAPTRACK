
import { mockTasks } from "../data/mock-tasks";
import type {
  ProjectActivity,
  Task,
} from "../types/task";

import {
  getProjects,
  saveProjects,
} from "../../projects/services/project-storage";

const TASK_STORAGE_KEY = "zaptrack.tasks";
const ACTIVITY_STORAGE_KEY = "zaptrack.project-activities";

export function getTasks(): Task[] {
  try {
    const stored = localStorage.getItem(TASK_STORAGE_KEY);

    if (stored === null) {
      return mockTasks;
    }

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed as Task[] : mockTasks;
  } catch (error) {
    console.error("Failed to load tasks:", error);
    return mockTasks;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(
      TASK_STORAGE_KEY,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.error("Failed to save tasks:", error);
  }
}

export function getActivities(): ProjectActivity[] {
  try {
    const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);

    if (stored === null) return [];

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed as ProjectActivity[]
      : [];
  } catch (error) {
    console.error("Failed to load activities:", error);
    return [];
  }
}

export function addActivity(activity: ProjectActivity): void {
  const activities = getActivities();

  // Keep the latest 100 activity records.
  const updatedActivities = [
    activity,
    ...activities,
  ].slice(0, 100);

  try {
    localStorage.setItem(
      ACTIVITY_STORAGE_KEY,
      JSON.stringify(updatedActivities)
    );
  } catch (error) {
    console.error("Failed to save activity:", error);
  }
}

/**
 * Synchronize task counters with project data.
 * Task records remain the source of truth.
 */
export function syncProjectTaskStats(
  projectId: string,
  tasks: Task[],
  touchUpdatedAt = true
): void {
  const projectTasks = tasks.filter(
    (task) => task.projectId === projectId
  );

  const completedTasks = projectTasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const projects = getProjects();

  const updatedProjects = projects.map((project) => {
    if (project.id !== projectId) return project;

    return {
      ...project,
      totalTasks: projectTasks.length,
      completedTasks,
      ...(touchUpdatedAt && {
        updatedAt: new Date().toISOString(),
      }),
    };
  });

  saveProjects(updatedProjects);
}
