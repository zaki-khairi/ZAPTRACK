
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import {
	CalendarDays,
	CheckCircle2,
	Clock3,
	FolderKanban,
	ListTodo,
	Search,
	ArrowUpRight,
} from "lucide-react";

import { useAuth } from "../../auth/hooks/useAuth";

import { getProjectsForUser } from "../../projects/services/project-storage";
import type { Project } from "../../projects/types/project";

import { getTasks } from "../services/task-storage";
import type {
	Task,
	TaskPriority,
	TaskStatus,
} from "../types/task";

type StatusFilter = "ALL" | TaskStatus;

type PriorityFilter = "ALL" | TaskPriority;

type DeadlineFilter =
	| "ALL"
	| "UPCOMING"
	| "OVERDUE";

const statusStyles: Record<TaskStatus, string> = {
	TODO: "bg-gray-100 text-gray-600",
	IN_PROGRESS: "bg-blue-50 text-blue-700",
	IN_REVIEW: "bg-amber-50 text-amber-700",
	DONE: "bg-emerald-50 text-emerald-700",
};

const priorityStyles: Record<TaskPriority, string> = {
	LOW: "bg-emerald-50 text-emerald-700",
	MEDIUM: "bg-amber-50 text-amber-700",
	HIGH: "bg-red-50 text-red-700",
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

function getTodayDate(): string {
	const date = new Date();

	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
}

function formatDate(date: string | null): string {
	if (!date) return "No deadline";

	const datePart = date.slice(0, 10);

	const parsedDate = new Date(`${datePart}T00:00:00`);

	if (Number.isNaN(parsedDate.getTime())) {
		return "Invalid date";
	}

	return new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	}).format(parsedDate);
}

function getStatusLabel(status: TaskStatus): string {
	return (
		statusOptions.find((item) => item.value === status)?.label ??
		status
	);
}

export function TasksPage() {
	const navigate = useNavigate();

	const { user } = useAuth();

	const [projects, setProjects] = useState<Project[]>([]);
	const [tasks, setTasks] = useState<Task[]>([]);

	// Filters
	const [search, setSearch] = useState("");

	const [statusFilter, setStatusFilter] =
		useState<StatusFilter>("ALL");

	const [priorityFilter, setPriorityFilter] =
		useState<PriorityFilter>("ALL");

	const [deadlineFilter, setDeadlineFilter] =
		useState<DeadlineFilter>("ALL");

	// Load user-owned projects and their tasks.
	useEffect(() => {
		if (!user) {
			setProjects([]);
			setTasks([]);
			return;
		}

		const userProjects = getProjectsForUser(user.id);

		const projectIds = new Set(
			userProjects.map((project) => project.id)
		);

		const userTasks = getTasks().filter((task) =>
			projectIds.has(task.projectId)
		);

		setProjects(userProjects);
		setTasks(userTasks);
	}, [user]);

	// Map project ID to project information.
	const projectMap = useMemo(
		() =>
			new Map(
				projects.map((project) => [
					project.id,
					project,
				])
			),
		[projects]
	);

	const today = getTodayDate();

	// Summary statistics.
	const completedTasks = tasks.filter(
		(task) => task.status === "DONE"
	).length;

	const inProgressTasks = tasks.filter(
		(task) => task.status === "IN_PROGRESS"
	).length;

	const overdueTasks = tasks.filter(
		(task) =>
			task.status !== "DONE" &&
			task.dueDate &&
			task.dueDate.slice(0, 10) < today
	).length;

	// Search, filters, and sorting.
	const filteredTasks = useMemo(() => {
		const keyword = search.trim().toLowerCase();

		return tasks
			.filter((task) => {
				const project = projectMap.get(task.projectId);

				const matchesSearch =
					task.title.toLowerCase().includes(keyword) ||
					task.description.toLowerCase().includes(keyword) ||
					(project?.name.toLowerCase().includes(keyword) ?? false);

				const matchesStatus =
					statusFilter === "ALL" ||
					task.status === statusFilter;

				const matchesPriority =
					priorityFilter === "ALL" ||
					task.priority === priorityFilter;

				const dueDate = task.dueDate?.slice(0, 10);

				const isOverdue =
					Boolean(dueDate) &&
					dueDate! < today &&
					task.status !== "DONE";

				const isUpcoming =
					Boolean(dueDate) &&
					dueDate! >= today &&
					task.status !== "DONE";

				const matchesDeadline =
					deadlineFilter === "ALL" ||
					(deadlineFilter === "OVERDUE" && isOverdue) ||
					(deadlineFilter === "UPCOMING" && isUpcoming);

				return (
					matchesSearch &&
					matchesStatus &&
					matchesPriority &&
					matchesDeadline
				);
			})
			.sort((a, b) => {
				// Tasks with no deadline are placed last.
				const dateA = a.dueDate
					? a.dueDate.slice(0, 10)
					: "9999-12-31";

				const dateB = b.dueDate
					? b.dueDate.slice(0, 10)
					: "9999-12-31";

				return dateA.localeCompare(dateB);
			});
	}, [
		tasks,
		projectMap,
		search,
		statusFilter,
		priorityFilter,
		deadlineFilter,
		today,
	]);

	const statistics = [
		{
			title: "Total Tasks",
			value: tasks.length,
			icon: ListTodo,
			color: "text-brand-600",
			background: "bg-brand-50",
		},
		{
			title: "In Progress",
			value: inProgressTasks,
			icon: Clock3,
			color: "text-blue-600",
			background: "bg-blue-50",
		},
		{
			title: "Completed",
			value: completedTasks,
			icon: CheckCircle2,
			color: "text-emerald-600",
			background: "bg-emerald-50",
		},
		{
			title: "Overdue",
			value: overdueTasks,
			icon: CalendarDays,
			color: "text-red-600",
			background: "bg-red-50",
		},
	];

	return (
		<div className="space-y-7">
			{/* Header */}
			<section>
				<h1 className="text-2xl font-bold tracking-tight text-gray-900">
					My Tasks
				</h1>

				<p className="mt-1 text-sm text-gray-500">
					Welcome back, {user?.name}. Here's an overview of
					your tasks.
				</p>
			</section>

			{/* Statistics */}
			<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{statistics.map((item) => {
					const Icon = item.icon;

					return (
						<div
							key={item.title}
							className="rounded-2xl border border-app-border bg-white p-5"
						>
							<div className="flex items-center justify-between">
								<p className="text-sm font-medium text-gray-500">
									{item.title}
								</p>

								<div
									className={`rounded-xl p-2.5 ${item.background} ${item.color}`}
								>
									<Icon size={20} />
								</div>
							</div>

							<h2 className="mt-4 text-3xl font-bold text-gray-900">
								{item.value.toString().padStart(2, "0")}
							</h2>
						</div>
					);
				})}
			</section>

			{/* Task Filters */}
			<section className="space-y-4 rounded-2xl border border-app-border bg-white p-5">
				<div>
					<h2 className="font-bold text-gray-900">
						All My Tasks
					</h2>

					<p className="mt-1 text-xs text-gray-400">
						Tasks from projects owned by your account.
					</p>
				</div>

				<div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
					{/* Search */}
					<div className="relative xl:col-span-1">
						<Search
							size={17}
							className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
						/>

						<input
							type="search"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							placeholder="Search tasks..."
							className="h-11 w-full rounded-xl border border-app-border bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500"
						/>
					</div>

					{/* Status */}
					<select
						value={statusFilter}
						onChange={(event) =>
							setStatusFilter(
								event.target.value as StatusFilter
							)
						}
						aria-label="Filter by status"
						className="h-11 rounded-xl border border-app-border bg-white px-3 text-sm text-gray-600 outline-none focus:border-brand-500"
					>
						<option value="ALL">All Status</option>

						{statusOptions.map((item) => (
							<option key={item.value} value={item.value}>
								{item.label}
							</option>
						))}
					</select>

					{/* Priority */}
					<select
						value={priorityFilter}
						onChange={(event) =>
							setPriorityFilter(
								event.target.value as PriorityFilter
							)
						}
						aria-label="Filter by priority"
						className="h-11 rounded-xl border border-app-border bg-white px-3 text-sm text-gray-600 outline-none focus:border-brand-500"
					>
						<option value="ALL">All Priority</option>
						<option value="HIGH">High</option>
						<option value="MEDIUM">Medium</option>
						<option value="LOW">Low</option>
					</select>

					{/* Deadline */}
					<select
						value={deadlineFilter}
						onChange={(event) =>
							setDeadlineFilter(
								event.target.value as DeadlineFilter
							)
						}
						aria-label="Filter by deadline"
						className="h-11 rounded-xl border border-app-border bg-white px-3 text-sm text-gray-600 outline-none focus:border-brand-500"
					>
						<option value="ALL">All Deadlines</option>
						<option value="UPCOMING">Upcoming</option>
						<option value="OVERDUE">Overdue</option>
					</select>
				</div>
			</section>

			{/* Tasks List */}
			<section className="overflow-hidden rounded-2xl border border-app-border bg-white">
				<div className="flex items-center justify-between border-b border-app-border px-5 py-4">
					<h2 className="font-bold text-gray-900">
						Task List
					</h2>

					<span className="text-xs text-gray-400">
						{filteredTasks.length} tasks found
					</span>
				</div>

				{filteredTasks.length === 0 ? (
					<div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
						<div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
							<FolderKanban size={26} />
						</div>

						<h3 className="mt-4 font-semibold text-gray-900">
							No tasks found
						</h3>

						<p className="mt-1 max-w-sm text-sm text-gray-500">
							No tasks match your current filters. Try adjusting
							your search or create a task in one of your projects.
						</p>

						{projects.length === 0 && (
							<button
								type="button"
								onClick={() => navigate("/app/projects")}
								className="mt-4 text-sm font-semibold text-brand-600 hover:text-brand-700"
							>
								Explore My Projects
							</button>
						)}
					</div>
				) : (
					<div className="overflow-x-auto">
						<table className="w-full min-w-[800px] text-left">
							<thead className="border-b border-app-border bg-gray-50">
								<tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
									<th className="px-5 py-4">Task</th>
									<th className="px-5 py-4">Project</th>
									<th className="px-5 py-4">Priority</th>
									<th className="px-5 py-4">Status</th>
									<th className="px-5 py-4">Due Date</th>
									<th className="px-5 py-4 text-right">
										Action
									</th>
								</tr>
							</thead>

							<tbody className="divide-y divide-gray-100">
								{filteredTasks.map((task) => {
									const project = projectMap.get(task.projectId);

									if (!project) return null;

									const isOverdue =
										task.status !== "DONE" &&
										Boolean(task.dueDate) &&
										task.dueDate!.slice(0, 10) < today;

									return (
										<tr
											key={task.id}
											className="transition hover:bg-gray-50"
										>
											{/* Task */}
											<td className="px-5 py-4">
												<p className="text-sm font-semibold text-gray-800">
													{task.title}
												</p>

												<p className="mt-1 max-w-xs truncate text-xs text-gray-400">
													{task.description || "No description"}
												</p>
											</td>

											{/* Project */}
											<td className="px-5 py-4">
												<span className="text-sm text-gray-600">
													{project.name}
												</span>
											</td>

											{/* Priority */}
											<td className="px-5 py-4">
												<span
													className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
												>
													{task.priority}
												</span>
											</td>

											{/* Status */}
											<td className="px-5 py-4">
												<span
													className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}
												>
													{getStatusLabel(task.status)}
												</span>
											</td>

											{/* Due Date */}
											<td className="whitespace-nowrap px-5 py-4">
												<span
													className={`text-xs font-medium ${isOverdue
															? "text-red-600"
															: "text-gray-500"
														}`}
												>
													{formatDate(task.dueDate)}
												</span>
											</td>

											{/* Action */}
											<td className="px-5 py-4 text-right">
												<button
													type="button"
													onClick={() =>
														navigate(
															`/app/projects/${task.projectId}`
														)
													}
													className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
												>
													Open Project
													<ArrowUpRight size={14} />
												</button>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				)}
			</section>
		</div>
	);
}
