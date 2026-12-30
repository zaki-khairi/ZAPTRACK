
import {
  FolderKanban,
  ListTodo,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router";

const statistics = [
  {
    title: "Active Projects",
    value: "06",
    description: "Projects currently running",
    icon: FolderKanban,
  },
  {
    title: "Total Tasks",
    value: "48",
    description: "Tasks across all projects",
    icon: ListTodo,
  },
  {
    title: "Completed Tasks",
    value: "35",
    description: "Tasks successfully completed",
    icon: CheckCircle2,
  },
  {
    title: "Overdue Tasks",
    value: "03",
    description: "Tasks past their deadline",
    icon: Clock3,
  },
];

const projects = [
  { name: "Website Redesign", category: "Design", progress: 75 },
  { name: "ZapTrack Development", category: "Development", progress: 45 },
  { name: "Mobile Application", category: "Development", progress: 90 },
];

const upcomingTasks = [
  {
    name: "Implement Authentication",
    project: "ZapTrack Development",
    date: "Dec 08, 2026",
  },
  {
    name: "Create Landing Page",
    project: "Website Redesign",
    date: "Dec 10, 2026",
  },
  {
    name: "API Integration",
    project: "Mobile Application",
    date: "Dec 12, 2026",
  },
];

export function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here's an overview of your workspace.
          </p>
        </div>
      </div>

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

                <div className="rounded-xl bg-brand-50 p-2.5 text-brand-600">
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-gray-900">
                {item.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Project and Task Overview */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-app-border bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-gray-900">My Projects</h2>
              <p className="mt-1 text-xs text-gray-400">
                Track your project progress
              </p>
            </div>

            <Link
              to="/app/projects"
              className="flex items-center gap-1 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
            >
              View All

              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="space-y-6">
            {projects.map((project) => (
              <div key={project.name}>
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {project.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {project.category}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-gray-700">
                    {project.progress}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-app-border bg-white p-6">
          <h2 className="font-bold text-gray-900">Upcoming Tasks</h2>
          <p className="mt-1 text-xs text-gray-400">
            Keep track of your deadlines
          </p>

          <div className="mt-6 space-y-5">
            {upcomingTasks.map((task) => (
              <div key={task.name} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-500" />

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {task.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {task.project}
                  </p>
                  <p className="mt-2 text-xs font-medium text-brand-600">
                    {task.date}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
