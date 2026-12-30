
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

/**
 * Get projects belonging to a specific user.
 *
 * Legacy projects without ownerId are assigned to
 * the first user who accesses them.
 */
export function getProjectsForUser(
  userId: string
): Project[] {
  const allProjects = getProjects();

  let needsMigration = false;

  const normalizedProjects = allProjects.map((project) => {
    const legacyProject = project as Project & {
      ownerId?: string;
    };

    if (
      !legacyProject.ownerId ||
      legacyProject.ownerId === "__DEMO_OWNER__"
    ) {
      needsMigration = true;

      return {
        ...project,
        ownerId: userId,
      };
    }

    return project;
  });

  if (
    needsMigration ||
    localStorage.getItem(STORAGE_KEY) === null
  ) {
    saveProjects(normalizedProjects);
  }

  return normalizedProjects.filter(
    (project) => project.ownerId === userId
  );
}

/**
 * Save projects for a particular user
 * without overwriting other users' projects.
 */
export function saveProjectsForUser(
  userId: string,
  userProjects: Project[]
): void {
  const allProjects = getProjects();

  const otherUserProjects = allProjects.filter(
    (project) => project.ownerId !== userId
  );

  const updatedUserProjects = userProjects.map(
    (project) => ({
      ...project,
      ownerId: userId,
    })
  );

  saveProjects([
    ...otherUserProjects,
    ...updatedUserProjects,
  ]);
}