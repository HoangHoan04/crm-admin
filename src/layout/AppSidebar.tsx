import { Handshake } from "lucide-react";
import { ROUTES } from "@/common/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { menuItems, type MenuItem } from "@/config/menu";
import { cn } from "@/lib/utils";
import { useUser } from "@/store/authStore";
import useDashboardStore from "@/store/dashboardStore";
import { filterMenuByPermission } from "@/utils";
import { ChevronDown, ChevronRight, LayoutGrid } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const hasChildren = (item?: MenuItem) => Boolean(item?.children?.length);

const pathMatches = (itemPath: string | undefined, pathname: string) => {
  if (!itemPath) return false;
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
};

const itemContainsPath = (item: MenuItem, pathname: string): boolean => {
  if (pathMatches(item.path, pathname)) return true;
  return (
    item.children?.some((child) => itemContainsPath(child, pathname)) ?? false
  );
};

const collectOpenIds = (
  items: MenuItem[],
  pathname: string,
  trail: string[] = [],
): string[] => {
  for (const item of items) {
    if (item.isGroup) continue;
    const nextTrail = [...trail, item.id];
    if (hasChildren(item)) {
      const nested = collectOpenIds(item.children!, pathname, nextTrail);
      if (nested.length) return nested;
    }
    if (pathMatches(item.path, pathname)) return nextTrail;
  }
  return [];
};

export const AppLogo = ({ className = "w-9 h-9" }) => (
  <div
    className={`${className} flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-sm`}
  >
    <Handshake className="w-3/5 h-3/5" />
  </div>
);

export const AppSidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const layoutMode = useDashboardStore((state) => state.settings.layoutMode);
  const accordionMenu = useDashboardStore(
    (state) => state.settings.accordionMenu,
  );
  const isCollapsed = useDashboardStore(
    (state) => state.settings.collapseSidebar,
  );
  const sidebarPosition = useDashboardStore(
    (state) => state.settings.sidebarPosition,
  );
  const showSidebar = useDashboardStore((state) => state.settings.showSidebar);
  const addTab = useDashboardStore((state) => state.addTab);
  const updateSettings = useDashboardStore((state) => state.updateSettings);

  const isRTL = layoutMode === "RTL";
  const isTwoColumn = layoutMode === "two column";
  const tooltipSide: "left" | "right" = isTwoColumn
    ? isRTL
      ? "left"
      : "right"
    : isRTL || sidebarPosition === "right"
      ? "left"
      : "right";

  const user = useUser();
  const visibleMenuItems = useMemo(
    () => filterMenuByPermission(menuItems, user),
    [user],
  );

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const [activeParentId, setActiveParentId] = useState<string | null>(null);

  useEffect(() => {
    const ids = collectOpenIds(visibleMenuItems, location.pathname);
    if (!ids.length) return;
    if (isTwoColumn) {
      setActiveParentId(ids[0]);
      setOpenMenus((prev) => {
        const next = { ...prev };
        ids.forEach((id) => {
          next[id] = true;
        });
        return next;
      });
      return;
    }
    setOpenMenus((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = true;
      });
      return next;
    });
  }, [location.pathname, isTwoColumn, visibleMenuItems]);

  if (!showSidebar) return null;

  const openLeaf = (item: MenuItem) => {
    if (!item.path) return;
    addTab({
      id: item.id,
      path: item.path,
      label: item.label,
    });
    navigate(item.path);
  };

  const toggleMenu = (item: MenuItem, siblings: MenuItem[]) => {
    setOpenMenus((prev) => {
      const isOpen = !!prev[item.id];
      const next = { ...prev };
      if (accordionMenu) {
        siblings.forEach((sibling) => {
          if (sibling.id !== item.id && hasChildren(sibling)) {
            next[sibling.id] = false;
          }
        });
      }
      next[item.id] = !isOpen;
      return next;
    });
  };

  const handleMenuClick = (item: MenuItem, siblings: MenuItem[]) => {
    if (hasChildren(item)) {
      if (isCollapsed) {
        updateSettings({ collapseSidebar: false });
      }
      toggleMenu(item, siblings);
      return;
    }
    openLeaf(item);
  };

  const renderMenuItem = (item: MenuItem, siblings: MenuItem[], depth = 0) => {
    if (item.isGroup) {
      const groupLabel = item.groupName || "";
      return (
        <div
          key={item.groupName}
          className="pt-4 pb-1 px-4 font-bold text-muted-foreground/90 select-none"
        >
          {!isCollapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <small className="block truncate text-[10px] lowercase">
                  {groupLabel}
                </small>
              </TooltipTrigger>
              <TooltipContent side={tooltipSide} sideOffset={8}>
                {groupLabel}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="h-px w-6 bg-border/20 mx-auto mt-2" />
          )}
        </div>
      );
    }

    const isActive =
      pathMatches(item.path, location.pathname) && !hasChildren(item);
    const isBranchActive =
      hasChildren(item) && itemContainsPath(item, location.pathname);
    const isOpen = !!openMenus[item.id];
    const Icon = item.icon;
    const label = item.label || item.id;
    const padLeft =
      depth === 0 ? "px-5" : depth === 1 ? "pl-8 pr-4" : "pl-11 pr-4";

    return (
      <div key={item.id} className="w-full relative">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => handleMenuClick(item, siblings)}
              className={cn(
                "w-full flex items-center justify-between rounded-lg font-medium transition-all duration-200 select-none mb-1 cursor-pointer",
                isCollapsed
                  ? "justify-center p-2.5"
                  : `${padLeft} py-2.5 text-[13px]`,
                isActive || isBranchActive
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-muted-foreground hover:bg-primary/5 hover:text-primary",
              )}
            >
              <div className="flex min-w-0 items-center gap-3 overflow-hidden">
                {Icon && (
                  <Icon
                    className={cn(
                      "size-4.5 shrink-0",
                      isActive || isBranchActive ? "text-primary" : "",
                    )}
                  />
                )}
                {!isCollapsed && <span className="truncate">{label}</span>}
              </div>
              {!isCollapsed && hasChildren(item) && (
                <div className="shrink-0">
                  {isOpen ? (
                    <ChevronDown className="size-4 opacity-70" />
                  ) : (
                    <ChevronRight
                      className={cn("size-4 opacity-70", isRTL && "rotate-180")}
                    />
                  )}
                </div>
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side={tooltipSide} sideOffset={8}>
            {label}
          </TooltipContent>
        </Tooltip>
        {hasChildren(item) && (
          <div
            className={cn(
              "grid transition-[grid-template-rows] duration-200 ease-out",
              !isCollapsed && isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="mt-1 ml-4 flex flex-col border-l border-border">
                {item.children!.map((child) =>
                  renderMenuItem(child, item.children!, depth + 1),
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (isTwoColumn) {
    const handleIconClick = (item: MenuItem) => {
      if (hasChildren(item)) {
        setActiveParentId((prev) => (prev === item.id ? null : item.id));
        return;
      }
      setActiveParentId(null);
      openLeaf(item);
    };

    const activeParent = visibleMenuItems.find(
      (item) => item.id === activeParentId,
    );
    const isCol2Open = !!activeParent;

    return (
      <TooltipProvider delayDuration={300}>
        <div
          className={cn(
            "h-full flex flex-row shrink-0 border-r border-border z-20 transition-all duration-300",
            isRTL ? "border-l border-r-0 flex-row-reverse" : "",
          )}
          style={{
            background: "var(--sidebar-bg, var(--background))",
            color: "inherit",
          }}
        >
          <div className="w-15 shrink-0 flex flex-col h-full overflow-hidden">
            <div
              onClick={() => navigate(ROUTES.MAIN.HOME.path)}
              className="h-16 flex items-center justify-center shrink-0 border-b border-border/20 cursor-pointer"
            >
              <div className="size-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-black shadow-md hover:scale-105 active:scale-95 transition-transform duration-200">
                <LayoutGrid className="size-5" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <div className="flex flex-col items-center gap-1 py-3 px-2">
                {visibleMenuItems.map((item) => {
                  if (item.isGroup) return null;
                  const Icon = item.icon;
                  const highlighted =
                    activeParentId === item.id ||
                    itemContainsPath(item, location.pathname);
                  return (
                    <Tooltip key={item.id}>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => handleIconClick(item)}
                          className={cn(
                            "w-full h-10 flex items-center justify-center rounded-lg transition-all duration-200 cursor-pointer",
                            highlighted
                              ? "bg-primary text-primary-foreground shadow-md"
                              : "hover:bg-white/10",
                          )}
                        >
                          {Icon && <Icon className="size-4.5 shrink-0" />}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side={tooltipSide} sideOffset={8}>
                        {item.label || item.id}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          </div>
          <div
            className={cn(
              "h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out",
              isCol2Open ? "w-52 opacity-100" : "w-0 opacity-0",
            )}
            style={{
              background: "var(--sidebar-bg, var(--background))",
              borderRight: isCol2Open ? "1px solid var(--border)" : "none",
            }}
          >
            {activeParent && (
              <>
                <div className="h-16 flex items-center px-4 border-b border-border/20 shrink-0 gap-2 min-w-0">
                  {activeParent.icon && (
                    <activeParent.icon className="size-4 shrink-0 opacity-70" />
                  )}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="min-w-0 truncate text-xs font-bold uppercase tracking-widest opacity-60">
                        {activeParent.label || activeParent.id}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side={tooltipSide} sideOffset={8}>
                      {activeParent.label || activeParent.id}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div className="flex-1 overflow-y-auto no-scrollbar p-2">
                  <div className="space-y-0.5">
                    {activeParent.children?.map((child) =>
                      renderMenuItem(child, activeParent.children || [], 1),
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delayDuration={300}>
      <aside
        style={{
          width: isCollapsed
            ? "var(--sidebar-collapsed-width, 70px)"
            : "var(--sidebar-width, 260px)",
          background: "var(--sidebar-bg, var(--background))",
        }}
        className={cn(
          "h-screen border-r border-border shrink-0 select-none transition-[width] duration-200 flex flex-col z-20 overflow-hidden",
          isRTL ? "border-l border-r-0" : "",
        )}
      >
        <div
          className={cn(
            "flex items-center h-24 shrink-0 transition-all duration-300 gap-3 border-b border-border/10",
            isCollapsed ? "justify-center px-2" : "px-6",
          )}
        >
          <div
            className="flex items-center gap-3 truncate cursor-pointer group select-none"
            onClick={() => navigate(ROUTES.MAIN.HOME.path)}
          >
            <AppLogo className="w-10 h-10 transition-transform duration-300 group-hover:scale-105" />

            <div className="flex flex-col">
              <span className="text-md font-extrabold tracking-wider whitespace-nowrap logo-shimmer text-slate-900 leading-tight">
                CRM
              </span>
              <span className="text-[0.65rem] tracking-[0.25em] font-semibold text-cyan-600 uppercase leading-none">
                QUẢN LÝ KHÁCH HÀNG
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar p-2">
          <div className="space-y-0.5">
            {visibleMenuItems.map((item) =>
              renderMenuItem(item, visibleMenuItems),
            )}
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
};

export default AppSidebar;
