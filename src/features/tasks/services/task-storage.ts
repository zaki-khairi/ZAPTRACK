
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

/**
 * Normalize task position for each project and status.
 * Preserves the existing relative order when migrating old data.
 */
function normalizeTaskPositions(tasks: Task[]): Task[] {
  const groups = new Map<string, Task[]>();

  tasks.forEach((task) => {
    const key = `${task.projectId}:${task.status}`;
    const group = groups.get(key) ?? [];

    group.push(task);
    groups.set(key, group);
  });

  const positionMap = new Map<string, number>();

  groups.forEach((group) => {
    const sorted = [...group].sort((a, b) => {
      const aPosition = Number.isFinite(a.position)
        ? a.position
        : Number.MAX_SAFE_INTEGER;

      const bPosition = Number.isFinite(b.position)
        ? b.position
        : Number.MAX_SAFE_INTEGER;

      return aPosition - bPosition;
    });

    sorted.forEach((task, index) => {
      positionMap.set(task.id, index);
    });
  });

  return tasks.map((task) => ({
    ...task,
    position: positionMap.get(task.id) ?? 0,
  }));
}

export function getTasks(): Task[] {
  try {
    const stored = localStorage.getItem(TASK_STORAGE_KEY);

    if (stored === null) {
      const initialTasks = normalizeTaskPositions(mockTasks);

      localStorage.setItem(
        TASK_STORAGE_KEY,
        JSON.stringify(initialTasks)
      );

      return initialTasks;
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return normalizeTaskPositions(mockTasks);
    }

    const normalized = normalizeTaskPositions(parsed as Task[]);

    // Migrate old localStorage data.
    localStorage.setItem(
      TASK_STORAGE_KEY,
      JSON.stringify(normalized)
    );

    return normalized;
  } catch (error) {
    console.error("Failed to load tasks:", error);
    return normalizeTaskPositions(mockTasks);
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    const normalized = normalizeTaskPositions(tasks);

    localStorage.setItem(
      TASK_STORAGE_KEY,
      JSON.stringify(normalized)
    );
  } catch (error) {
    console.error("Failed to save tasks:", error);

    throw new Error("Unable to persist task data.");
  }
}

/**
 * Activity history
 */
export function getActivities(): ProjectActivity[] {
  try {
    const stored = localStorage.getItem(ACTIVITY_STORAGE_KEY);

    if (stored === null) return [];

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? (parsed as ProjectActivity[])
      : [];
  } catch (error) {
    console.error("Failed to load activities:", error);
    return [];
  }
}

export function addActivity(activity: ProjectActivity): void {
  const activities = getActivities();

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
 * Synchronize project task statistics.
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
      ...(touchUpdatedAt
        ? { updatedAt: new Date().toISOString() }
        : {}),
    };
  });

  saveProjects(updatedProjects);
}
