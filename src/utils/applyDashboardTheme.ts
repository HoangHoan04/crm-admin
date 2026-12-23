import type { DashboardSettings } from "@/store/dashboardStore";

export function applyDashboardTheme(s: DashboardSettings): void {
  const root = document.documentElement;
  const isDark =
    s.theme === "dark" ||
    (s.theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  root.classList.toggle("dark", isDark);
  root.setAttribute("data-layout", s.layoutMode);
  root.setAttribute("data-sidebar-position", s.sidebarPosition);
  root.setAttribute("data-config-position", s.configPosition);
  root.setAttribute("dir", s.layoutMode === "RTL" ? "rtl" : "ltr");

  if (s.grayscale) root.style.setProperty("filter", "grayscale(100%)");
  else if (s.colorBlind)
    root.style.setProperty(
      "filter",
      "contrast(120%) saturate(130%) sepia(20%)",
    );
  else root.style.removeProperty("filter");

  root.style.setProperty("--primary", s.primaryColor);
  root.style.setProperty("--color-primary", s.primaryColor);
  root.style.setProperty("--primary-hover", shadeColor(s.primaryColor, -12));
  root.style.setProperty("--primary-active", shadeColor(s.primaryColor, -22));
  root.style.setProperty(
    "--primary-muted",
    hexToRgba(s.primaryColor, isDark ? 0.18 : 0.12),
  );
  root.style.setProperty("--ring", hexToRgba(s.primaryColor, 0.4));
  root.style.setProperty("--radius", `${s.borderRadius}px`);
  root.style.setProperty("--sidebar-width", `${s.sidebarWidth}px`);
  root.style.setProperty(
    "--sidebar-collapsed-width",
    `${s.sidebarCollapsedWidth}px`,
  );
  root.style.setProperty("--font-family", s.fontFamily);
  root.style.setProperty("--title-size", `${s.titleSize}px`);
  root.style.setProperty("--body-size", `${s.bodySize}px`);
  root.style.removeProperty("font-size");
  root.style.fontFamily = `'${s.fontFamily}', sans-serif`;
  root.style.removeProperty("font-weight");
  root.style.removeProperty("font-style");

  const weight =
    s.fontWeight === "light"
      ? "300"
      : s.fontWeight === "normal"
        ? "400"
        : s.fontWeight === "medium"
          ? "500"
          : "600";
  const fontWeight = s.boldText ? "700" : weight;

  const body = document.body;
  if (body) {
    body.style.fontSize = `${s.bodySize}px`;
    body.style.fontFamily = `'${s.fontFamily}', sans-serif`;
    body.style.fontWeight = fontWeight;
    body.style.fontStyle = s.italicText ? "italic" : "normal";
  }

  const navbarColor = isDark ? s.navbarColorDark : s.navbarColorLight;
  const sidebarColor = isDark ? s.sidebarColorDark : s.sidebarColorLight;
  root.style.setProperty("--navbar-bg", navbarColor);
  root.style.setProperty("--sidebar-bg", sidebarColor);
  root.setAttribute("data-navbar-color-type", s.navbarColorType);
  root.setAttribute("data-sidebar-color-type", s.sidebarColorType);

  root.classList.toggle("s-uppercase", s.uppercaseText);
  root.classList.toggle("s-show-footer", s.showFooter);
  root.classList.toggle("s-fixed-footer", s.fixedFooter);
  root.classList.toggle("s-show-sidebar", s.showSidebar);
  root.classList.toggle("s-collapse-sidebar", s.collapseSidebar);
  root.classList.toggle("s-show-tabs", s.showTabs);
  root.classList.toggle("s-watermark", s.watermark);
}

function hexToRgba(hex: string, alpha: number): string {
  const raw = (hex || "").replace("#", "").trim();
  if (raw.length !== 6) return `rgba(59, 130, 246, ${alpha})`;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shadeColor(hex: string, percent: number): string {
  const raw = (hex || "").replace("#", "").trim();
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + Math.round(255 * (percent / 100)));
  const g = clamp(((num >> 8) & 0xff) + Math.round(255 * (percent / 100)));
  const b = clamp((num & 0xff) + Math.round(255 * (percent / 100)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
