
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";

import type {
  Project,
  ProjectFormValues,
} from "../types/project";

interface ProjectFormModalProps {
  project: Project | null;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => void;
}

const colorOptions = [
  "#5B5FEF",
  "#269B72",
  "#E59A32",
  "#E15D78",
  "#2699C8",
  "#8B5CF6",
];

const inputClass =
  "w-full rounded-xl border border-app-border bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export function ProjectFormModal({
  project,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const isEditing = Boolean(project);

  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(
    project?.description ?? ""
  );
  const [color, setColor] = useState(
    project?.color ?? colorOptions[0]
  );
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Project name is required.");
      return;
    }

    if (trimmedName.length > 60) {
      setError("Project name cannot exceed 60 characters.");
      return;
    }

    onSubmit({
      name: trimmedName,
      description: description.trim(),
      color,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-app-border px-6 py-5">
          <div>
            <h2
              id="project-modal-title"
              className="text-lg font-bold text-gray-900"
            >
              {isEditing ? "Edit Project" : "Create New Project"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {isEditing
                ? "Update your project information."
                : "Create a new workspace for your tasks."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            <div>
              <label
                htmlFor="project-name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Project Name <span className="text-red-500">*</span>
              </label>

              <input
                id="project-name"
                type="text"
                value={name}
                maxLength={60}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                placeholder="Enter project name..."
                className={inputClass}
                autoFocus
              />

              {error && (
                <p role="alert" className="mt-2 text-xs text-red-500">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="project-description"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Description
              </label>

              <textarea
                id="project-description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Describe your project..."
                rows={4}
                maxLength={250}
                className={`${inputClass} resize-none`}
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {description.length}/250
              </p>
            </div>

            <div>
              <label className="mb-3 block text-sm font-medium text-gray-700">
                Project Color
              </label>

              <div className="flex flex-wrap gap-3">
                {colorOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-label={`Select color ${option}`}
                    aria-pressed={color === option}
                    onClick={() => setColor(option)}
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                      color === option
                        ? "ring-2 ring-offset-2"
                        : "hover:scale-110"
                    }`}
                    style={{
                      backgroundColor: option,
                      outlineColor:
                        color === option ? option : "transparent",
                    }}
                  >
                    {color === option && (
                      <span className="h-2.5 w-2.5 rounded-full bg-white" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-app-border px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-app-border px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              {isEditing ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
