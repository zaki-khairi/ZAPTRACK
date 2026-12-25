
import {
  Navigate,
  Outlet,
} from "react-router";

import { useAuth } from "../../features/auth/hooks/useAuth";

export function GuestRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <Navigate
        to="/app/dashboard"
        replace
      />
    );
  }

  return <Outlet />;
}
