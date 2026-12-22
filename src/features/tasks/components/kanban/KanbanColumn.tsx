
import { useEffect, useState, type DragEvent } from "react";

import { Plus } from "lucide-react";

import type {
	Task,
	TaskMoveHandler,
	TaskStatus,
} from "../../types/task";

import { DraggableTaskCard } from "./DraggableTaskCard";

interface KanbanColumnProps {
	status: TaskStatus;
	title: string;
	tasks: Task[];
	draggingTaskId: string | null;
	readOnly?: boolean;
	onDragStateChange: (id: string | null) => void;
	onMoveTask: TaskMoveHandler;
	onCreateTask: () => void;
	onEditTask: (task: Task) => void;
	onDeleteTask: (task: Task) => void;
}

const columnStyles: Record<TaskStatus, string> = {
	TODO: "border-t-gray-400",
	IN_PROGRESS: "border-t-blue-500",
	IN_REVIEW: "border-t-amber-500",
	DONE: "border-t-emerald-500",
};

export function KanbanColumn({
	status,
	title,
	tasks,
	draggingTaskId,
	readOnly = false,
	onDragStateChange,
	onMoveTask,
	onCreateTask,
	onEditTask,
	onDeleteTask,
}: KanbanColumnProps) {
	const [isDragOver, setIsDragOver] = useState(false);

	useEffect(() => {
		if (!draggingTaskId) {
			setIsDragOver(false);
		}
	}, [draggingTaskId]);

	const sortedTasks = [...tasks].sort(
		(a, b) => a.position - b.position
	);

	function handleDragOver(event: DragEvent<HTMLDivElement>) {
		if (readOnly || !draggingTaskId) return;

		event.preventDefault();

		event.dataTransfer.dropEffect = "move";

		setIsDragOver(true);
	}

	function handleDragLeave(event: DragEvent<HTMLDivElement>) {
		const nextTarget = event.relatedTarget;

		if (
			nextTarget instanceof Node &&
			event.currentTarget.contains(nextTarget)
		) {
			return;
		}

		setIsDragOver(false);
	}

	function handleDrop(event: DragEvent<HTMLDivElement>) {
		if (readOnly) return;

		event.preventDefault();

		setIsDragOver(false);

		const draggedId =
			event.dataTransfer.getData("application/x-zaptrack-task") ||
			event.dataTransfer.getData("text/plain");

		if (!draggedId) return;

		// Dropping on the empty area appends the task.
		onMoveTask(draggedId, status);

		onDragStateChange(null);
	}

	return (
		<div
			onDragOver={handleDragOver}
			onDragLeave={handleDragLeave}
			onDrop={handleDrop}
			className={`flex min-h-[420px] flex-col rounded-xl border border-t-4 p-3 transition-colors ${columnStyles[status]
				} ${isDragOver
					? "border-brand-300 bg-brand-50/50"
					: "border-app-border bg-gray-50"
				}`}
		>
			{/* Column Header */}
			<div className="mb-4 flex items-center justify-between gap-2 px-1">
				<div className="flex items-center gap-2">
					<h3 className="text-sm font-bold text-gray-800">
						{title}
					</h3>

					<span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-gray-500">
						{tasks.length}
					</span>
				</div>

				{!readOnly && (
					<button
						type="button"
						onClick={onCreateTask}
						title={`Add task to ${title}`}
						aria-label={`Add task to ${title}`}
						className="rounded-lg p-1.5 text-gray-400 transition hover:bg-white hover:text-brand-600"
					>
						<Plus size={17} />
					</button>
				)}
			</div>

			{/* Task Container */}
			<div className="flex flex-1 flex-col gap-3">
				{sortedTasks.map((task) => (
					<DraggableTaskCard
						key={task.id}
						task={task}
						draggingTaskId={draggingTaskId}
						readOnly={readOnly}
						onDragStateChange={onDragStateChange}
						onMoveTask={onMoveTask}
						onEdit={onEditTask}
						onDelete={onDeleteTask}
					/>
				))}

				{tasks.length === 0 && (
					<div className="flex min-h-32 flex-1 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white/70">
						<p className="text-xs text-gray-400">
							{readOnly ? "No tasks" : "Drop tasks here"}
						</p>
					</div>
				)}
			</div>
		</div>
	);
}
