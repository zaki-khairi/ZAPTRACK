
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Columns3,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";

import type { Project, ProjectFormValues } from "../types/project";

import { ProjectHeader } from "../components/ProjectHeader";
import { ProjectStats } from "../components/ProjectStats";
import { ProjectFormModal } from "../components/ProjectFormModal";

import { getProjects, saveProjects } from "../services/project-storage";

import { TaskFormModal } from "../../tasks/components/TaskFormModal";

import { KanbanBoard } from "../../tasks/components/kanban/KanbanBoard";

import {
  addActivity,
  getActivities,
  getTasks,
  saveTasks,
  syncProjectTaskStats,
} from "../../tasks/services/task-storage";

import type {
  ProjectActivity,
  Task,
  TaskFormValues as TaskValues,
  TaskPriority,
  TaskStatus,
  TaskMoveHandler,
} from "../../tasks/types/task";

type DetailTab =
  | "kanban"
  | "overview"
  | "tasks"
  | "activity";

type StatusFilter = "ALL" | TaskStatus;
type PriorityFilter = "ALL" | TaskPriority;

const taskStatuses: {
  label: string;
  value: TaskStatus;
}[] = [
    { label: "To Do", value: "TODO" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "In Review", value: "IN_REVIEW" },
    { label: "Done", value: "DONE" },
  ];

function getTodayDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(date: string | null) {
  if (!date) return "No deadline";

  const datePart = date.slice(0, 10);

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${datePart}T00:00:00`));
}

function formatActivityDate(date: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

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

function getStatusLabel(status: TaskStatus) {
  return taskStatuses.find((item) => item.value === status)?.label ?? status;
}

function reindexProjectColumns(
  tasks: Task[],
  projectId: string,
  statuses: TaskStatus[]
): Task[] {
  const uniqueStatuses = [...new Set(statuses)];
  const positionMap = new Map<string, number>();

  uniqueStatuses.forEach((status) => {
    const columnTasks = tasks
      .filter(
        (task) =>
          task.projectId === projectId &&
          task.status === status
      )
      .sort((a, b) => a.position - b.position);

    columnTasks.forEach((task, index) => {
      positionMap.set(task.id, index);
    });
  });

  return tasks.map((task) => {
    const position = positionMap.get(task.id);

    return position === undefined
      ? task
      : { ...task, position };
  });
}

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [initialTaskStatus, setInitialTaskStatus] =
    useState<TaskStatus>("TODO");

  const [project, setProject] = useState<Project | null>(() => {
    return getProjects().find((item) => item.id === projectId) ?? null;
  });

  const [tasks, setTasks] = useState<Task[]>(() =>
    getTasks().filter((task) => task.projectId === projectId)
  );

  const [activities, setActivities] = useState<ProjectActivity[]>(() =>
    getActivities().filter(
      (activity) => activity.projectId === projectId
    )
  );

  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");
  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(true);

  // Synchronize existing project statistics when opening the detail page.

  useEffect(() => {
    setIsLoadingProject(true);

    if (!projectId) {
      setProject(null);
      setTasks([]);
      setActivities([]);
      setIsLoadingProject(false);
      return;
    }

    const allTasks = getTasks();

    const existingProject = getProjects().find(
      (item) => item.id === projectId
    );

    if (!existingProject) {
      setProject(null);
      setTasks([]);
      setActivities([]);
      setIsLoadingProject(false);
      return;
    }

    // Synchronize project statistics.
    syncProjectTaskStats(projectId, allTasks, false);

    const updatedProject = getProjects().find(
      (item) => item.id === projectId
    );

    setProject(updatedProject ?? null);

    // Reload tasks for selected project.
    setTasks(
      allTasks.filter((task) => task.projectId === projectId)
    );

    // Reload activities for selected project.
    setActivities(
      getActivities().filter(
        (activity) => activity.projectId === projectId
      )
    );

    // Reset page-specific state.
    setActiveTab("overview");
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setEditingTask(null);
    setIsTaskModalOpen(false);
    setIsProjectModalOpen(false);

    setIsLoadingProject(false);
  }, [projectId]);


  // Keep only tasks that belong to this project.
  const filteredTasks = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(keyword) ||
        task.description.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        task.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  // Update tasks, local storage, and project counters.
  function persistTasks(nextTasks: Task[], updateProject = true) {
    saveTasks(nextTasks);

    const projectTasks = nextTasks.filter(
      (task) => task.projectId === projectId
    );

    setTasks(projectTasks);

    if (projectId && updateProject) {
      syncProjectTaskStats(projectId, nextTasks, true);

      const updatedProject = getProjects().find(
        (item) => item.id === projectId
      );

      if (updatedProject) {
        setProject(updatedProject);
      }
    }
  }

  // Record activity history.
  function recordActivity(
    type: ProjectActivity["type"],
    taskTitle: string,
    description: string
  ) {
    if (!projectId) return;

    const activity: ProjectActivity = {
      id: crypto.randomUUID(),
      projectId,
      taskTitle,
      type,
      description,
      createdAt: new Date().toISOString(),
    };

    addActivity(activity);

    setActivities((current) => [
      activity,
      ...current,
    ]);
  }

  // Open create task modal.
  function handleCreateTask(status: TaskStatus = "TODO") {
    if (!project || project.status === "ARCHIVED") return;

    setEditingTask(null);
    setInitialTaskStatus(status);
    setIsTaskModalOpen(true);
  }

  // Open edit task modal.
  function handleEditTask(task: Task) {
    if (
      !projectId ||
      !project ||
      project.status === "ARCHIVED" ||
      task.projectId !== projectId
    ) {
      return;
    }

    setEditingTask(task);
    setInitialTaskStatus(task.status);
    setIsTaskModalOpen(true);
  }

  // Create or update task.

  function handleSubmitTask(values: TaskValues) {
    if (
      !projectId ||
      !project ||
      project.status === "ARCHIVED"
    ) {
      return;
    }

    const allTasks = getTasks();
    const now = new Date().toISOString();

    if (editingTask) {
      const previousTask = allTasks.find(
        (task) =>
          task.id === editingTask.id &&
          task.projectId === projectId
      );

      if (!previousTask) return;

      const hasStatusChanged =
        previousTask.status !== values.status;

      // Keep current position if status remains the same.
      // Otherwise, append task to the destination column.
      const targetPosition = hasStatusChanged
        ? allTasks
          .filter(
            (task) =>
              task.projectId === projectId &&
              task.status === values.status &&
              task.id !== editingTask.id
          )
          .reduce(
            (max, task) => Math.max(max, task.position),
            -1
          ) + 1
        : previousTask.position;

      let updatedTasks = allTasks.map((task) =>
        task.id === editingTask.id
          ? {
            ...task,
            ...values,
            position: targetPosition,
            dueDate: values.dueDate || null,
            updatedAt: now,
          }
          : task
      );

      // Reindex source and destination columns.
      if (hasStatusChanged) {
        updatedTasks = reindexProjectColumns(
          updatedTasks,
          projectId,
          [previousTask.status, values.status]
        );
      }

      persistTasks(updatedTasks);

      if (hasStatusChanged) {
        recordActivity(
          "TASK_STATUS_CHANGED",
          values.title,
          `Task status changed from ${getStatusLabel(previousTask.status)} to ${getStatusLabel(values.status)}.`
        );
      } else {
        recordActivity(
          "TASK_UPDATED",
          values.title,
          `Updated task "${values.title}".`
        );
      }
    } else {
      const nextPosition = allTasks
        .filter(
          (task) =>
            task.projectId === projectId &&
            task.status === values.status
        )
        .reduce(
          (max, task) => Math.max(max, task.position),
          -1
        ) + 1;

      const newTask: Task = {
        id: crypto.randomUUID(),
        projectId,
        ...values,
        position: nextPosition,
        dueDate: values.dueDate || null,
        createdAt: now,
        updatedAt: now,
      };

      persistTasks([
        ...allTasks,
        newTask,
      ]);

      recordActivity(
        "TASK_CREATED",
        newTask.title,
        `Created task "${newTask.title}".`
      );
    }

    setIsTaskModalOpen(false);
    setEditingTask(null);
    setInitialTaskStatus("TODO");
  }


  // Delete task.

  function handleDeleteTask(task: Task) {
    if (
      !projectId ||
      !project ||
      project.status === "ARCHIVED" ||
      task.projectId !== projectId
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;

    const nextTasks = getTasks().filter(
      (item) => item.id !== task.id
    );

    const updatedTasks = reindexProjectColumns(
      nextTasks,
      projectId,
      [task.status]
    );

    persistTasks(updatedTasks);

    recordActivity(
      "TASK_DELETED",
      task.title,
      `Deleted task "${task.title}".`
    );
  }


  // Update project information.
  function handleEditProject(values: ProjectFormValues) {
    if (!projectId) return;

    const allProjects = getProjects();

    const updatedProjects = allProjects.map((item) =>
      item.id === projectId
        ? {
          ...item,
          ...values,
          updatedAt: new Date().toISOString(),
        }
        : item
    );

    saveProjects(updatedProjects);

    const updatedProject = updatedProjects.find(
      (item) => item.id === projectId
    );

    setProject(updatedProject ?? null);
    setIsProjectModalOpen(false);
  }


  const handleMoveTask: TaskMoveHandler = (
    taskId,
    targetStatus,
    targetTaskId,
    placement = "before"
  ) => {
    if (
      !projectId ||
      !project ||
      project.status === "ARCHIVED"
    ) {
      return;
    }

    const allTasks = getTasks();

    // Find the task being dragged.
    const movingTask = allTasks.find(
      (task) =>
        task.id === taskId &&
        task.projectId === projectId
    );

    if (!movingTask) return;

    if (targetTaskId) {
      const targetTask = allTasks.find(
        (task) =>
          task.id === targetTaskId &&
          task.projectId === projectId &&
          task.status === targetStatus
      );

      if (!targetTask) return;
    }

    const sourceStatus = movingTask.status;
    const now = new Date().toISOString();

    // Get destination column without the moving task.
    const targetColumn = allTasks
      .filter(
        (task) =>
          task.projectId === projectId &&
          task.status === targetStatus &&
          task.id !== taskId
      )
      .sort((a, b) => a.position - b.position);

    let insertionIndex = targetColumn.length;

    // Find the position relative to the target card.
    if (targetTaskId) {
      const targetIndex = targetColumn.findIndex(
        (task) => task.id === targetTaskId
      );

      if (targetIndex !== -1) {
        insertionIndex =
          targetIndex + (placement === "after" ? 1 : 0);
      }
    }

    // Insert the moving task into the destination column.
    const destinationTasks = [...targetColumn];

    destinationTasks.splice(insertionIndex, 0, {
      ...movingTask,
      status: targetStatus,
    });

    // Avoid unnecessary persistence when order is unchanged.
    if (sourceStatus === targetStatus) {
      const originalOrder = allTasks
        .filter(
          (task) =>
            task.projectId === projectId &&
            task.status === sourceStatus
        )
        .sort((a, b) => a.position - b.position)
        .map((task) => task.id);

      const nextOrder = destinationTasks.map(
        (task) => task.id
      );

      const unchanged =
        originalOrder.length === nextOrder.length &&
        originalOrder.every(
          (id, index) => id === nextOrder[index]
        );

      if (unchanged) return;
    }

    // Calculate new destination positions.
    const positionMap = new Map<string, number>();

    destinationTasks.forEach((task, index) => {
      positionMap.set(task.id, index);
    });

    // Recalculate source positions if status changed.
    if (sourceStatus !== targetStatus) {
      const sourceTasks = allTasks
        .filter(
          (task) =>
            task.projectId === projectId &&
            task.status === sourceStatus &&
            task.id !== taskId
        )
        .sort((a, b) => a.position - b.position);

      sourceTasks.forEach((task, index) => {
        positionMap.set(task.id, index);
      });
    }

    // Apply new status and positions.
    const updatedTasks = allTasks.map((task) => {
      if (task.id === taskId) {
        return {
          ...task,
          status: targetStatus,
          position: insertionIndex,
          updatedAt: now,
        };
      }

      const nextPosition = positionMap.get(task.id);

      if (nextPosition !== undefined) {
        return {
          ...task,
          position: nextPosition,
        };
      }

      return task;
    });

    persistTasks(updatedTasks);

    // Record activity only if status actually changed.
    if (sourceStatus !== targetStatus) {
      const getLabel = (status: TaskStatus) =>
        status.replaceAll("_", " ");

      recordActivity(
        "TASK_STATUS_CHANGED",
        movingTask.title,
        `Moved "${movingTask.title}" from ${getLabel(sourceStatus)} to ${getLabel(targetStatus)}.`
      );
    }
  };

  if (isLoadingProject) {
    return (
      <div className="flex min-h-80 items-center justify-center">
        <p className="text-sm text-gray-500">
          Loading project...
        </p>
      </div>
    );
  }

  // Find project.
  if (!project) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-app-border bg-white p-6 text-center">
        <h2 className="text-lg font-bold text-gray-900">
          Project Not Found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          This project may have been deleted or does not exist.
        </p>

        <button
          type="button"
          onClick={() => navigate("/app/projects")}
          className="mt-5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Projects
        </button>
      </div>
    );
  }

  const recentTasks = [...tasks]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const upcomingTasks = tasks
    .filter(
      (task) =>
        task.status !== "DONE" &&
        task.dueDate &&
        task.dueDate.slice(0, 10) >= getTodayDate()
    )
    .sort((a, b) =>
      (a.dueDate ?? "").localeCompare(b.dueDate ?? "")
    )
    .slice(0, 5);

  const tabs: {
    label: string;
    value: DetailTab;
    icon: typeof Activity;
  }[] = [
      {
        label: "Kanban",
        value: "kanban",
        icon: Columns3,
      },
      {
        label: "Tasks",
        value: "tasks",
        icon: CheckCircle2,
      },
      {
        label: "Activity",
        value: "activity",
        icon: Clock3,
      },
      {
        label: "Overview",
        value: "overview",
        icon: Activity,
      },
    ];

  return (
    <div className="space-y-7">
      {/* Project Header */}
      <ProjectHeader
        project={project}
        onBack={() => navigate("/app/projects")}
        onEdit={() => setIsProjectModalOpen(true)}
      />

      {/* Project Statistics */}
      <ProjectStats tasks={tasks} />

      {/* Project Tabs */}
      <div className="border-b border-app-border">
        <nav className="-mb-px flex flex-wrap gap-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.value;

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium transition ${isActive
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
                  }`}
              >
                <Icon size={17} />
                {tab.label}

                {tab.value === "tasks" && (
                  <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                    {tasks.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Kanban */}
      {activeTab === "kanban" && (
        <KanbanBoard
          tasks={tasks}
          readOnly={project.status === "ARCHIVED"}
          onMoveTask={handleMoveTask}
          onCreateTask={handleCreateTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />
      )}

      {/* Tasks */}
      {activeTab === "tasks" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Project Tasks
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Manage all tasks belonging to this project.
              </p>
            </div>
          </div>

          {/* Task Filters */}
          <div className="flex flex-col gap-3 rounded-2xl border border-app-border bg-white p-4 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tasks..."
                className="h-10 w-full rounded-xl border border-app-border bg-gray-50 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filter tasks by status"
              className="h-10 rounded-xl border border-app-border bg-white px-3 text-sm text-gray-600 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Status</option>

              {taskStatuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value as PriorityFilter)
              }
              aria-label="Filter tasks by priority"
              className="h-10 rounded-xl border border-app-border bg-white px-3 text-sm text-gray-600 outline-none focus:border-brand-500"
            >
              <option value="ALL">All Priority</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Task List */}
          <div className="overflow-hidden rounded-2xl border border-app-border bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead className="border-b border-app-border bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    <th className="px-5 py-4">Task</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Due Date</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold text-gray-800">
                          {task.title}
                        </p>

                        <p className="mt-1 max-w-xs truncate text-xs text-gray-400">
                          {task.description || "No description"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority]}`}
                        >
                          {task.priority}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}
                        >
                          {getStatusLabel(task.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">
                        {formatDate(task.dueDate)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="Edit task"
                            aria-label={`Edit ${task.title}`}
                            onClick={() => handleEditTask(task)}
                            disabled={project.status === "ARCHIVED"}
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-brand-50 hover:text-brand-600 disabled:opacity-40"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete task"
                            aria-label={`Delete ${task.title}`}
                            onClick={() => handleDeleteTask(task)}
                            disabled={project.status === "ARCHIVED"}
                            className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-14 text-center">
                        <p className="font-semibold text-gray-800">
                          No tasks found
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Try changing your filters or create a new task.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Activity */}
      {activeTab === "activity" && (
        <section className="rounded-2xl border border-app-border bg-white p-6">
          <h2 className="font-bold text-gray-900">
            Project Activity
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Recent changes and activities in this project.
          </p>

          {activities.length === 0 ? (
            <div className="py-14 text-center">
              <Activity className="mx-auto text-gray-300" size={32} />

              <p className="mt-3 font-semibold text-gray-800">
                No activity yet
              </p>

              <p className="mt-1 text-sm text-gray-400">
                Activities will appear here when you manage tasks.
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-6">
              {activities.map((activity) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0 flex-1 border-b border-gray-100 pb-5">
                    <p className="text-sm font-semibold text-gray-800">
                      {activity.description}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {activity.taskTitle}
                    </p>

                    <p className="mt-2 text-xs text-brand-600">
                      {formatActivityDate(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Overview */}
      {activeTab === "overview" && (
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            {/* Recent Tasks */}
            <div className="rounded-2xl border border-app-border bg-white p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-gray-900">
                    Recent Tasks
                  </h2>

                  <p className="mt-1 text-xs text-gray-400">
                    Recently updated tasks in this project.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("tasks")}
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  View All
                </button>
              </div>

              {recentTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-400">
                  No tasks available yet.
                </p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {recentTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {task.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          Updated {formatDate(task.updatedAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status]}`}
                      >
                        {getStatusLabel(task.status)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {/* Upcoming Tasks */}
            <div className="rounded-2xl border border-app-border bg-white p-5">
              <h2 className="font-bold text-gray-900">
                Upcoming Deadlines
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Tasks that need your attention.
              </p>

              <div className="mt-5 space-y-5">
                {upcomingTasks.length === 0 ? (
                  <p className="py-4 text-sm text-gray-400">
                    No upcoming deadlines.
                  </p>
                ) : (
                  upcomingTasks.map((task) => (
                    <div key={task.id} className="flex gap-3">
                      <div className="mt-0.5 rounded-lg bg-brand-50 p-2 text-brand-600">
                        <CalendarDays size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {task.title}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(task.dueDate)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Project Info */}
            <div className="rounded-2xl border border-app-border bg-white p-5">
              <h2 className="font-bold text-gray-900">
                Project Information
              </h2>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs text-gray-400">Project Status</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {project.status === "ACTIVE" ? "Active" : "Archived"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Created At</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDate(project.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-400">Last Updated</p>
                  <p className="mt-1 text-sm font-medium text-gray-800">
                    {formatDate(project.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Task Modal */}
      {isTaskModalOpen && (
        <TaskFormModal
          key={editingTask?.id ?? initialTaskStatus}
          task={editingTask}
          initialStatus={initialTaskStatus}
          onClose={() => {
            setIsTaskModalOpen(false);
            setEditingTask(null);
            setInitialTaskStatus("TODO");
          }}
          onSubmit={handleSubmitTask}
        />
      )}

      {/* Project Edit Modal */}
      {isProjectModalOpen && (
        <ProjectFormModal
          project={project}
          onClose={() => setIsProjectModalOpen(false)}
          onSubmit={handleEditProject}
        />
      )}
    </div>
  );
}
