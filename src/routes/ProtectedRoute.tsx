import { ROUTES } from "@/common/constants/routes";
import { useUser } from "@/store/authStore";
import { canAccessRoute } from "@/utils/permission.util";
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

interface ProtectedRouteProps {
  permission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permission,
}) => {
  const user = useUser();

  if (!canAccessRoute(user, permission)) {
    return <Navigate to={ROUTES.MAIN.HOME.path} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
