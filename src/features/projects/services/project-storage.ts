
import { mockProjects } from "../data/mock-projects";
import type { Project } from "../types/project";

const STORAGE_KEY = "zaptrack.projects";

export function getProjects(): Project[] {
  try {
    const storedProjects = localStorage.getItem(STORAGE_KEY);

    if (!storedProjects) {
      return mockProjects;
    }

    const parsed = JSON.parse(storedProjects);

    if (!Array.isArray(parsed)) {
      return mockProjects;
    }

    return parsed as Project[];
  } catch (error) {
    console.error("Failed to load projects:", error);
    return mockProjects;
  }
}

export function saveProjects(projects: Project[]): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(projects)
    );
  } catch (error) {
    console.error("Failed to save projects:", error);
  }
}
