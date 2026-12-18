
import {
  CheckCircle2,
  CircleDot,
  Clock3,
  ListTodo,
} from "lucide-react";

import type { Task } from "../../tasks/types/task";

interface ProjectStatsProps {
  tasks: Task[];
}

function getTodayDate() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function ProjectStats({ tasks }: ProjectStatsProps) {
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "IN_PROGRESS"
  ).length;

  const overdueTasks = tasks.filter((task) => {
    if (!task.dueDate || task.status === "DONE") return false;

    return task.dueDate.slice(0, 10) < getTodayDate();
  }).length;

  const progress =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const statistics = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: ListTodo,
      color: "text-brand-600",
      background: "bg-brand-50",
    },
    {
      title: "Completed",
      value: completedTasks,
      icon: CheckCircle2,
      color: "text-emerald-600",
      background: "bg-emerald-50",
    },
    {
      title: "In Progress",
      value: inProgressTasks,
      icon: CircleDot,
      color: "text-blue-600",
      background: "bg-blue-50",
    },
    {
      title: "Overdue",
      value: overdueTasks,
      icon: Clock3,
      color: "text-red-600",
      background: "bg-red-50",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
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

                <div className={`rounded-xl p-2 ${item.background} ${item.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-gray-900">
                {item.value.toString().padStart(2, "0")}
              </p>
            </div>
          );
        })}
      </div>

      {/* Project Progress */}
      <div className="rounded-2xl border border-app-border bg-white p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">
              Project Progress
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              {completedTasks} of {totalTasks} tasks completed
            </p>
          </div>

          <span className="text-xl font-bold text-brand-600">
            {progress}%
          </span>
        </div>

        <div
          className="h-2.5 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-label="Project progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-brand-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
