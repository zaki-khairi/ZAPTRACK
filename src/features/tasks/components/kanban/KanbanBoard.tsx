
import { useState } from "react";
import { Plus } from "lucide-react";

import type {
  Task,
  TaskMoveHandler,
  TaskStatus,
} from "../../types/task";

import { KanbanColumn } from "./KanbanColumn";

interface KanbanBoardProps {
  tasks: Task[];
  readOnly?: boolean;
  onMoveTask: TaskMoveHandler;
  onCreateTask: (status?: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
}

const columns: {
  title: string;
  status: TaskStatus;
}[] = [
  {
    title: "To Do",
    status: "TODO",
  },
  {
    title: "In Progress",
    status: "IN_PROGRESS",
  },
  {
    title: "In Review",
    status: "IN_REVIEW",
  },
  {
    title: "Done",
    status: "DONE",
  },
];

export function KanbanBoard({
  tasks,
  readOnly = false,
  onMoveTask,
  onCreateTask,
  onEditTask,
  onDeleteTask,
}: KanbanBoardProps) {
  const [draggingTaskId, setDraggingTaskId] =
    useState<string | null>(null);

  return (
    <section className="space-y-5">
      {/* Board Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Kanban Board
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Drag and drop tasks to update their progress.
          </p>
        </div>

        {!readOnly && (
          <button
            type="button"
            onClick={() => onCreateTask()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <Plus size={17} />
            Add Task
          </button>
        )}
      </div>

      {/* Kanban Columns */}
      <div className="overflow-x-auto pb-4">
        <div className="grid min-w-[1040px] grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.status
            );

            return (
              <KanbanColumn
                key={column.status}
                status={column.status}
                title={column.title}
                tasks={columnTasks}
                draggingTaskId={draggingTaskId}
                readOnly={readOnly}
                onDragStateChange={setDraggingTaskId}
                onMoveTask={onMoveTask}
                onCreateTask={() =>
                  onCreateTask(column.status)
                }
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
              />
            );
          })}
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Use the drag handle to move a task. Drop above or below
        another task to change its position. You can also use the
        status selector on each task card.
      </p>
    </section>
  );
}
