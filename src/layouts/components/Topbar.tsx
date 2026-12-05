
import { Bell, Search } from "lucide-react";

export function Topbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-app-border bg-white px-5 md:px-8">
      <div className="relative w-full max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="search"
          placeholder="Search anything..."
          className="h-11 w-full rounded-xl border border-app-border bg-gray-50 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
      </div>

      <div className="ml-4 flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100"
        >
          <Bell size={20} />
        </button>

        <div className="flex items-center gap-3 border-l border-app-border pl-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700">
            Z
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              ZapTrack User
            </p>
            <p className="text-xs text-gray-400">
              Personal Workspace
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
