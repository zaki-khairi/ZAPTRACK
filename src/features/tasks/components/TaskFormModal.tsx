
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";

import type {
  Task,
  TaskFormValues,
  TaskPriority,
  TaskStatus,
} from "../types/task";

interface TaskFormModalProps {
  task: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

const inputClass =
  "w-full rounded-xl border border-app-border bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

const statuses: { label: string; value: TaskStatus }[] = [
  { label: "To Do", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "In Review", value: "IN_REVIEW" },
  { label: "Done", value: "DONE" },
];

const priorities: { label: string; value: TaskPriority }[] = [
  { label: "Low", value: "LOW" },
  { label: "Medium", value: "MEDIUM" },
  { label: "High", value: "HIGH" },
];

export function TaskFormModal({
  task,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const isEditing = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(
    task?.description ?? ""
  );
  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? "TODO"
  );
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "MEDIUM"
  );
  const [dueDate, setDueDate] = useState(
    task?.dueDate?.slice(0, 10) ?? ""
  );
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setError("Task title is required.");
      return;
    }

    if (trimmedTitle.length > 100) {
      setError("Task title cannot exceed 100 characters.");
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      status,
      priority,
      dueDate,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-app-border px-6 py-5">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-bold text-gray-900"
            >
              {isEditing ? "Edit Task" : "Create New Task"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {isEditing
                ? "Update your task information."
                : "Add a new task to this project."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">
            {/* Title */}
            <div>
              <label
                htmlFor="task-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Task Title *
              </label>

              <input
                id="task-title"
                value={title}
                maxLength={100}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setError("");
                }}
                placeholder="Enter task title..."
                className={inputClass}
                autoFocus
              />

              {error && (
                <p role="alert" className="mt-2 text-xs text-red-500">
                  {error}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="task-description"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Description
              </label>

              <textarea
                id="task-description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Describe this task..."
                rows={3}
                maxLength={500}
                className={`${inputClass} resize-none`}
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {description.length}/500
              </p>
            </div>

            {/* Status and Priority */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-status"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Status
                </label>

                <select
                  id="task-status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as TaskStatus)
                  }
                  className={inputClass}
                >
                  {statuses.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Priority
                </label>

                <select
                  id="task-priority"
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as TaskPriority)
                  }
                  className={inputClass}
                >
                  {priorities.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label
                htmlFor="task-deadline"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Due Date
              </label>

              <input
                id="task-deadline"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t border-app-border px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-app-border px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              {isEditing ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
