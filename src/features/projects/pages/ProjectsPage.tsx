
import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  ArrowUpDown,
  FolderKanban,
  Grid2X2,
  List,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";

import { ProjectCard } from "../components/ProjectCard";
import { ProjectFormModal } from "../components/ProjectFormModal";

import { getProjectsForUser, saveProjectsForUser } from "../services/project-storage";

import type {
  Project,
  ProjectFilter,
  ProjectFormValues,
  ProjectSort,
  ProjectView,
} from "../types/project";
import { useNavigate } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";

const filters: { label: string; value: ProjectFilter }[] = [
  { label: "All Projects", value: "ALL" },
  { label: "Active", value: "ACTIVE" },
  { label: "Archived", value: "ARCHIVED" },
];

function getProgress(project: Project): number {
  if (project.totalTasks === 0) return 0;

  return Math.round(
    (project.completedTasks / project.totalTasks) * 100
  );
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>(() =>
    user ? getProjectsForUser(user.id) : []
  );;

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("ALL");
  const [sortBy, setSortBy] = useState<ProjectSort>("recent");
  const [view, setView] = useState<ProjectView>("grid");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<Project | null>(null);
  const navigate = useNavigate();

  // Persist projects in localStorage.
  useEffect(() => {
    if (!user) return;

    saveProjectsForUser(user.id, projects);
  }, [projects, user]);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      return;
    }

    setProjects(getProjectsForUser(user.id));
  }, [user?.id]);

  // Summary statistics.
  const activeCount = projects.filter(
    (project) => project.status === "ACTIVE"
  ).length;

  const archivedCount = projects.filter(
    (project) => project.status === "ARCHIVED"
  ).length;

  // Search, filter, and sorting.
  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    const result = projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(normalizedSearch) ||
        project.description.toLowerCase().includes(normalizedSearch);

      const matchesFilter =
        filter === "ALL" || project.status === filter;

      return matchesSearch && matchesFilter;
    });

    return result.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);

        case "progress":
          return getProgress(b) - getProgress(a);

        case "recent":
        default:
          return (
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
          );
      }
    });
  }, [projects, search, filter, sortBy]);

  // Open create modal.
  function handleCreate() {
    setEditingProject(null);
    setIsModalOpen(true);
  }

  // Open edit modal.
  function handleEdit(project: Project) {
    setEditingProject(project);
    setIsModalOpen(true);
  }

  // Create or update project.
  function handleSubmit(values: ProjectFormValues) {
    if (!user) return;

    const now = new Date().toISOString();

    if (editingProject) {
      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === editingProject.id
            ? {
              ...project,
              ...values,
              updatedAt: now,
            }
            : project
        )
      );
    } else {
      const newProject: Project = {
        id: crypto.randomUUID(),
        ownerId: user.id,
        ...values,
        status: "ACTIVE",
        totalTasks: 0,
        completedTasks: 0,
        createdAt: now,
        updatedAt: now,
      };

      setProjects((currentProjects) => [
        newProject,
        ...currentProjects,
      ]);
    }

    setIsModalOpen(false);
    setEditingProject(null);
  }

  // Archive or restore project.
  function handleArchive(project: Project) {
    const nextStatus =
      project.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";

    setProjects((currentProjects) =>
      currentProjects.map((item) =>
        item.id === project.id
          ? {
            ...item,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          }
          : item
      )
    );
  }

  // Delete project.
  function handleDelete(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`
    );

    if (!confirmed) return;

    setProjects((currentProjects) =>
      currentProjects.filter((item) => item.id !== project.id)
    );
  }

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            My Projects
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage and track all your projects in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
        >
          <Plus size={18} />
          Create Project
        </button>
      </section>

      {/* Project Summary */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-app-border bg-white p-4">
          <p className="text-xs font-medium text-gray-500">
            Total Projects
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {projects.length.toString().padStart(2, "0")}
          </p>
        </div>

        <div className="rounded-xl border border-app-border bg-white p-4">
          <p className="text-xs font-medium text-gray-500">
            Active Projects
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {activeCount.toString().padStart(2, "0")}
          </p>
        </div>

        <div className="rounded-xl border border-app-border bg-white p-4 col-span-2 sm:col-span-1">
          <p className="text-xs font-medium text-gray-500">
            Archived Projects
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-500">
            {archivedCount.toString().padStart(2, "0")}
          </p>
        </div>
      </section>

      {/* Toolbar */}
      <section className="flex flex-col gap-4 rounded-2xl border border-app-border bg-white p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search projects..."
              className="h-11 w-full rounded-xl border border-app-border bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Sorting */}
            <div className="relative flex items-center">
              <ArrowUpDown
                size={16}
                className="absolute left-3 text-gray-400"
              />

              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as ProjectSort)
                }
                aria-label="Sort projects"
                className="h-10 appearance-none rounded-xl border border-app-border bg-white pl-9 pr-8 text-sm text-gray-600 outline-none focus:border-brand-500"
              >
                <option value="recent">Recently Updated</option>
                <option value="name">Project Name</option>
                <option value="progress">Highest Progress</option>
              </select>
            </div>

            {/* Grid / List Toggle */}
            <div className="flex items-center rounded-xl border border-app-border bg-gray-50 p-1">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`rounded-lg p-2 transition ${view === "grid"
                  ? "bg-white text-brand-600 shadow-sm"
                  : "text-gray-400 hover:text-gray-700"
                  }`}
              >
                <Grid2X2 size={18} />
              </button>

              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`rounded-lg p-2 transition ${view === "list"
                  ? "bg-white text-brand-600 shadow-sm"
                  : "text-gray-400 hover:text-gray-700"
                  }`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
          {filters.map((item) => {
            const count =
              item.value === "ALL"
                ? projects.length
                : item.value === "ACTIVE"
                  ? activeCount
                  : archivedCount;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${filter === item.value
                  ? "bg-brand-50 text-brand-600"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                  }`}
              >
                {item.label}

                <span
                  className={`rounded-md px-1.5 py-0.5 text-xs ${filter === item.value
                    ? "bg-white text-brand-600"
                    : "bg-gray-100 text-gray-500"
                    }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Project Results */}
      {filteredProjects.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <FolderKanban size={26} />
          </div>

          <h3 className="mt-4 font-semibold text-gray-900">
            No projects found
          </h3>

          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Try changing your search or filter, or create a new project.
          </p>

          {filter === "ALL" && !search && (
            <button
              type="button"
              onClick={handleCreate}
              className="mt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Create your first project
            </button>
          )}
        </div>
      ) : view === "grid" ? (
        /* Grid View */
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpen={(item) =>
                navigate(`/app/projects/${item.id}`)
              }
              onEdit={handleEdit}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          ))}
        </section>
      ) : (
        /* List View */
        <section className="overflow-hidden rounded-2xl border border-app-border bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-app-border bg-gray-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Project</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Progress</th>
                  <th className="px-5 py-4">Tasks</th>
                  <th className="px-5 py-4">Last Updated</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredProjects.map((project) => {
                  const progress = getProgress(project);
                  const isArchived = project.status === "ARCHIVED";

                  return (
                    <tr
                      key={project.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="h-10 w-1.5 rounded-full"
                            style={{
                              backgroundColor: project.color,
                            }}
                          />

                          <div>
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/app/projects/${project.id}`)
                              }
                              className="text-left text-sm font-semibold text-gray-800 hover:text-brand-600"
                            >
                              {project.name}
                            </button>

                            <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                              {project.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${isArchived
                            ? "bg-gray-100 text-gray-500"
                            : "bg-emerald-50 text-emerald-700"
                            }`}
                        >
                          {isArchived ? "Archived" : "Active"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="w-32">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-gray-700">
                              {progress}%
                            </span>
                          </div>

                          <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${progress}%`,
                                backgroundColor: project.color,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {project.completedTasks}/{project.totalTasks}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                        {formatDate(project.updatedAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="Edit project"
                            aria-label={`Edit ${project.name}`}
                            onClick={() => handleEdit(project)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-brand-50 hover:text-brand-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title={isArchived ? "Restore project" : "Archive project"}
                            aria-label={
                              isArchived
                                ? `Restore ${project.name}`
                                : `Archive ${project.name}`
                            }
                            onClick={() => handleArchive(project)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                          >
                            {isArchived ? (
                              <RotateCcw size={16} />
                            ) : (
                              <Archive size={16} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Delete project"
                            aria-label={`Delete ${project.name}`}
                            onClick={() => handleDelete(project)}
                            className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Project Modal */}
      {isModalOpen && (
        <ProjectFormModal
          project={editingProject}
          onClose={() => {
            setIsModalOpen(false);
            setEditingProject(null);
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
