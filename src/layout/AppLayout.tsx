import BackToTop from "@/components/common/BackToTop";
import ForceChangePassword from "@/components/common/ForceChangePassword";
import ConfigSetting from "@/components/common/ConfigSetting";
import TabsBar from "@/components/common/TabsBar";
import Watermark from "@/components/common/Watermark";
import { cn } from "@/lib/utils";
import useDashboardStore from "@/store/dashboardStore";
import { getRouteByPath } from "@/utils";
import React, { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AppFooter from "./AppFooter";
import AppNavbar from "./AppNavbar";
import AppSidebar from "./AppSidebar";

export const AppLayout: React.FC = () => {
  const layoutMode = useDashboardStore((state) => state.settings.layoutMode);
  const dynamicTitle = useDashboardStore(
    (state) => state.settings.dynamicTitle,
  );
  const isMaximized = useDashboardStore((state) => state.isMaximized);
  const location = useLocation();

  useEffect(() => {
    if (!dynamicTitle) return;
    const route = getRouteByPath(location.pathname);
    document.title = route?.label || "Admin Dashboard";
  }, [location.pathname, dynamicTitle]);

  const showHeader = layoutMode !== "without header";
  const isBoxed = layoutMode === "boxed" || layoutMode === "horizontal box";
  const isTwoColumn = layoutMode === "two column";
  const isHorizontal =
    layoutMode === "horizontal" ||
    layoutMode === "horizontal single" ||
    layoutMode === "horizontal overlay" ||
    layoutMode === "horizontal box";
  const sidebarPosition = useDashboardStore(
    (state) => state.settings.sidebarPosition,
  );
  const isSidebarLeft =
    !isTwoColumn && sidebarPosition === "left" && !isHorizontal;
  const isSidebarRight =
    !isTwoColumn && sidebarPosition === "right" && !isHorizontal;

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground flex flex-col">
      <Watermark />
      <ForceChangePassword />
      <ConfigSetting />
      <BackToTop />
      <div
        className={cn(
          "flex flex-1 flex-row w-full h-full overflow-hidden",
          isBoxed && "max-w-7xl mx-auto shadow-xl bg-background border-x",
        )}
      >
        {!isMaximized && (isTwoColumn || isSidebarLeft) && <AppSidebar />}

        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {showHeader && !isMaximized && <AppNavbar />}
          <TabsBar />
          <main
            id="main-content-viewport"
            className="flex-1 overflow-y-auto bg-muted/10 relative"
          >
            <Outlet />
          </main>
          {!isMaximized && <AppFooter />}
        </div>
        {isSidebarRight && !isMaximized && <AppSidebar />}
      </div>
    </div>
  );
};

export default AppLayout;
