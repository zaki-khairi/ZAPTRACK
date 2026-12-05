
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Settings,
  Zap,
} from "lucide-react";

import { NavLink } from "react-router";

const navigation = [
  {
    title: "Overview",
    path: "/app/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "My Projects",
    path: "/app/projects",
    icon: FolderKanban,
  },
  {
    title: "My Tasks",
    path: "/app/tasks",
    icon: CheckSquare,
  },
];

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-app-border bg-white">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
          <Zap size={23} fill="currentColor" />
        </div>

        <span className="text-xl font-bold tracking-tight">
          Zap<span className="text-brand-600">Track</span>
        </span>
      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 pt-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-brand-50 text-brand-600"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.title}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Settings */}
      <div className="border-t border-app-border p-4">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-500 transition hover:bg-gray-50 hover:text-gray-900"
        >
          <Settings size={19} />
          Settings
        </button>
      </div>
    </aside>
  );
}
