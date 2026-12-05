
import { Outlet } from "react-router";
import { Sidebar } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-app-bg">
      <Sidebar />

      <div className="min-h-screen pl-0 md:pl-64">
        <Topbar />

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
