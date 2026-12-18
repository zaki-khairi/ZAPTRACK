
import {
  Archive,
  CalendarDays,
  CheckCircle2,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";

import type { Project } from "../types/project";

interface ProjectCardProps {
  project: Project;
  onOpen: (project: Project) => void;
  onEdit: (project: Project) => void;
  onArchive: (project: Project) => void;
  onDelete: (project: Project) => void;
}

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

export function ProjectCard({
  project,
  onOpen,
  onEdit,
  onArchive,
  onDelete,
}: ProjectCardProps) {
  const progress = getProgress(project);
  const isArchived = project.status === "ARCHIVED";

  return (
    <article className="group overflow-hidden rounded-2xl border border-app-border bg-white transition-all duration-200 hover:-translate-y-1 hover:border-brand-100 hover:shadow-lg">
      {/* Project color indicator */}
      <div
        className="h-1.5"
        style={{ backgroundColor: project.color }}
      />

      <div className="p-5">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{
                backgroundColor: `${project.color}15`,
                color: project.color,
              }}
            >
              <CheckCircle2 size={21} />
            </div>

            <div className="min-w-0">
              <button
                type="button"
                onClick={() => onOpen(project)}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700"
              >
                View Details →
              </button>

              <span
                className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${isArchived
                    ? "bg-gray-100 text-gray-500"
                    : "bg-emerald-50 text-emerald-700"
                  }`}
              >
                {isArchived ? "Archived" : "Active"}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              title="Edit project"
              aria-label={`Edit ${project.name}`}
              onClick={() => onEdit(project)}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-brand-600"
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
              onClick={() => onArchive(project)}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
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
              onClick={() => onDelete(project)}
              className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Description */}
        <p className="mt-4 min-h-10 text-sm leading-5 text-gray-500">
          {project.description || "No description provided."}
        </p>

        {/* Progress */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Project Progress
            </span>

            <span className="text-sm font-semibold text-gray-800">
              {progress}%
            </span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-gray-100"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${project.name} progress`}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${progress}%`,
                backgroundColor: project.color,
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <CheckCircle2 size={15} />
            <span>
              {project.completedTasks}/{project.totalTasks} tasks
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <CalendarDays size={14} />
            <span>{formatDate(project.updatedAt)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
