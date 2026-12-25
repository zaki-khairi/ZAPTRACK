
import { Navigate, Route, Routes } from "react-router";

import { DashboardLayout } from "../../layouts/DashboardLayout";
import { DashboardPage } from "../../features/dashboard/pages/DashboardPage";
import { ProjectsPage } from "../../features/projects/pages/ProjectsPage";
import { ProjectDetailPage } from "../../features/projects/pages/ProjectDetailPage";
import { GuestRoute } from "./GuestRoute";
import { ForgotPasswordPage } from "../../features/auth/pages/ForgotPasswordPage";
import { RegisterPage } from "../../features/auth/pages/RegisterPage";
import { LoginPage } from "../../features/auth/pages/LoginPage";
import { ProtectedRoute } from "./ProtectedRoute";
// import { TasksPage } from "../../features/tasks/pages/TasksPage";

export function AppRouter() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<DashboardPage />}
          />

          <Route
            path="projects"
            element={<ProjectsPage />}
          />

          <Route
            path="projects/:projectId"
            element={<ProjectDetailPage />}
          />

          {/* <Route
            path="tasks"
            element={<TasksPage />}
          /> */}
        </Route>
      </Route>

      {/* Default Routes */}
      <Route
        path="/"
        element={<Navigate to="/app/dashboard" replace />}
      />

      <Route
        path="*"
        element={<Navigate to="/app/dashboard" replace />}
      />
    </Routes>
  );
}
