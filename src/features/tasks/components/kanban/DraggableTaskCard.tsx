
import { useState, type DragEvent } from "react";

import {
  CalendarDays,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";

import type {
  Task,
  TaskDropPosition,
  TaskMoveHandler,
  TaskStatus,
} from "../../types/task";

interface DraggableTaskCardProps {
  task: Task;
  draggingTaskId: string | null;
  readOnly?: boolean;
  onDragStateChange: (id: string | null) => void;
  onMoveTask: TaskMoveHandler;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const priorityStyles = {
  HIGH: "bg-red-50 text-red-600",
  MEDIUM: "bg-amber-50 text-amber-600",
  LOW: "bg-emerald-50 text-emerald-600",
};

const statusOptions: {
  label: string;
  value: TaskStatus;
}[] = [
  { label: "To Do", value: "TODO" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "In Review", value: "IN_REVIEW" },
  { label: "Done", value: "DONE" },
];

function formatDate(date: string | null): string {
  if (!date) return "No deadline";

  const datePart = date.slice(0, 10);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${datePart}T00:00:00`));
}

export function DraggableTaskCard({
  task,
  draggingTaskId,
  readOnly = false,
  onDragStateChange,
  onMoveTask,
  onEdit,
  onDelete,
}: DraggableTaskCardProps) {
  const [dropPosition, setDropPosition] =
    useState<TaskDropPosition | null>(null);

  const isDragging = draggingTaskId === task.id;

  function handleDragStart(event: DragEvent<HTMLButtonElement>) {
    if (readOnly) {
      event.preventDefault();
      return;
    }

    event.dataTransfer.effectAllowed = "move";

    event.dataTransfer.setData("text/plain", task.id);

    event.dataTransfer.setData(
      "application/x-zaptrack-task",
      task.id
    );

    onDragStateChange(task.id);
  }

  function handleDragOver(event: DragEvent<HTMLElement>) {
    if (readOnly || !draggingTaskId) return;

    event.preventDefault();

    if (draggingTaskId === task.id) {
      setDropPosition(null);
      return;
    }

    event.dataTransfer.dropEffect = "move";

    const rect = event.currentTarget.getBoundingClientRect();

    const middle = rect.top + rect.height / 2;

    setDropPosition(
      event.clientY < middle ? "before" : "after"
    );
  }

  function handleDragLeave(event: DragEvent<HTMLElement>) {
    const nextTarget = event.relatedTarget;

    if (
      nextTarget instanceof Node &&
      event.currentTarget.contains(nextTarget)
    ) {
      return;
    }

    setDropPosition(null);
  }

  function handleDrop(event: DragEvent<HTMLElement>) {
    if (readOnly) return;

    event.preventDefault();
    event.stopPropagation();

    const draggedId =
      event.dataTransfer.getData("application/x-zaptrack-task") ||
      event.dataTransfer.getData("text/plain");

    if (!draggedId || draggedId === task.id) {
      setDropPosition(null);
      return;
    }

    onMoveTask(
      draggedId,
      task.status,
      task.id,
      dropPosition ?? "after"
    );

    setDropPosition(null);
    onDragStateChange(null);
  }

  function handleDragEnd() {
    setDropPosition(null);
    onDragStateChange(null);
  }

  function handleStatusChange(value: TaskStatus) {
    if (value === task.status) return;

    onMoveTask(task.id, value);
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative"
    >
      {/* Drop Indicator - Before */}
      {dropPosition === "before" && (
        <div className="mb-2 h-1 rounded-full bg-brand-600 shadow-sm" />
      )}

      <article
        className={`rounded-xl border border-app-border bg-white p-4 shadow-sm transition-all ${
          isDragging
            ? "scale-[0.98] opacity-40"
            : "hover:border-brand-200 hover:shadow-md"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2">
            {!readOnly && (
              <button
                type="button"
                draggable
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                title="Drag to move task"
                aria-label={`Drag ${task.title} to another position`}
                className="mt-0.5 shrink-0 cursor-grab rounded-md p-1 text-gray-300 transition hover:bg-gray-100 hover:text-gray-600 active:cursor-grabbing"
              >
                <GripVertical size={18} />
              </button>
            )}

            <h3 className="break-words text-sm font-semibold leading-5 text-gray-800">
              {task.title}
            </h3>
          </div>

          {!readOnly && (
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                title="Edit task"
                aria-label={`Edit ${task.title}`}
                onClick={() => onEdit(task)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-brand-50 hover:text-brand-600"
              >
                <Pencil size={15} />
              </button>

              <button
                type="button"
                title="Delete task"
                aria-label={`Delete ${task.title}`}
                onClick={() => onDelete(task)}
                className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={15} />
              </button>
            </div>
          )}
        </div>

        {/* Description */}
        {task.description && (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-500">
            {task.description}
          </p>
        )}

        {/* Priority */}
        <div className="mt-4">
          <span
            className={`rounded-md px-2 py-1 text-[11px] font-semibold ${priorityStyles[task.priority]}`}
          >
            {task.priority}
          </span>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <CalendarDays size={14} />
            <span>{formatDate(task.dueDate)}</span>
          </div>

          {!readOnly && (
            <select
              value={task.status}
              aria-label={`Change status for ${task.title}`}
              onChange={(event) =>
                handleStatusChange(
                  event.target.value as TaskStatus
                )
              }
              className="max-w-32 rounded-md border border-gray-100 bg-white px-1.5 py-1 text-[10px] text-gray-500 outline-none focus:border-brand-500"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </article>

      {/* Drop Indicator - After */}
      {dropPosition === "after" && (
        <div className="mt-2 h-1 rounded-full bg-brand-600 shadow-sm" />
      )}
    </div>
  );
}
