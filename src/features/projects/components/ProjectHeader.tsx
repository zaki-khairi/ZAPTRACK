
import {
  ArrowLeft,
  FolderKanban,
  Pencil,
} from "lucide-react";

import type { Project } from "../types/project";

interface ProjectHeaderProps {
  project: Project;
  onBack: () => void;
  onEdit: () => void;
}

export function ProjectHeader({
  project,
  onBack,
  onEdit,
}: ProjectHeaderProps) {
  const isArchived = project.status === "ARCHIVED";

  return (
    <section className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-brand-600"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: `${project.color}15`,
              color: project.color,
            }}
          >
            <FolderKanban size={27} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                {project.name}
              </h1>

              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  isArchived
                    ? "bg-gray-100 text-gray-500"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {isArchived ? "Archived" : "Active"}
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
              {project.description || "No project description provided."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border border-app-border bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-brand-200 hover:text-brand-600"
        >
          <Pencil size={16} />
          Edit Project
        </button>
      </div>
    </section>
  );
}
