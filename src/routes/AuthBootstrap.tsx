import { useAuthStore, useIsAuthLoading } from "@/store/authStore";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { Outlet } from "react-router-dom";

export default function AuthBootstrap() {
  const initAuth = useAuthStore((s) => s.initAuth);
  const isLoading = useIsAuthLoading();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return <Outlet />;
}
