
import { Navigate, Route, Routes } from "react-router";

import { DashboardLayout } from "../../layouts/DashboardLayout";
import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { ProjectsPage } from "../../features/projects/pages/ProjectsPage";
import { ProjectDetailPage } from "../../features/projects/pages/ProjectDetailPage";
// import { TasksPage } from "../../features/tasks/pages/TasksPage";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/app/dashboard" replace />} />

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:projectId" element={<ProjectDetailPage />}/>
        {/* <Route path="tasks" element={<TasksPage />} /> */}
      </Route>

      <Route
        path="*"
        element={<Navigate to="/app/dashboard" replace />}
      />
    </Routes>
  );
}
