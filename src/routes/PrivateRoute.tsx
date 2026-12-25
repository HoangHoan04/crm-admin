import { ROUTES } from "@/common/constants/routes";
import PortalPage from "@/pages/portal";
import {
  useIsAuthLoading,
  useIsAuthenticated,
  useUser,
} from "@/store/authStore";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useIsAuthLoading();

  const user = useUser();

  if (isLoading) return null;
  // Tài khoản nhà phân phối chỉ có cổng riêng, không vào màn quản trị.
  if (isAuthenticated && user?.customerId) return <PortalPage />;

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to={ROUTES.AUTH.LOGIN.path} replace />
  );
};

export default PrivateRoute;
