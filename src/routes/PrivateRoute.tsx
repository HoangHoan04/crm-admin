import { ROUTES } from "@/common/constants/routes";
import { useIsAuthLoading, useIsAuthenticated } from "@/store/authStore";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useIsAuthLoading();

  if (isLoading) return null;

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to={ROUTES.AUTH.LOGIN.path} replace />
  );
};

export default PrivateRoute;
