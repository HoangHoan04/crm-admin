import { CRM_PORTAL_TABS, type PortalTab } from "./_tabs";
import ForceChangePassword from "@/components/common/ForceChangePassword";
import ToggeTheme from "@/components/common/ToggeTheme";
import { money } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { useGet } from "@/hooks/_api";
import { useAuthStore } from "@/store/authStore";
import { LogOut } from "lucide-react";
import { useState } from "react";
import CatalogTab from "./CatalogTab";
import MoneyTab from "./MoneyTab";
import SellOutTab from "./SellOutTab";
import StockTab from "./StockTab";
import { PORTAL } from "./_tabs";

/** Cổng nhà phân phối: chỉ thấy dữ liệu của mình và cấp dưới (QT-83). */
export default function PortalPage() {
  const logout = useAuthStore((s) => s.logout);
  const { data } = useGet<any>(`${PORTAL}/me`);
  const [tab, setTab] = useState<PortalTab>("sell");
  const me = data?.data;
  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <ForceChangePassword />
      <header className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <div className="min-w-0">
          <div className="truncate font-semibold">
            {me?.distributor?.name ?? "Cổng nhà phân phối"}
          </div>
          <div className="text-xs text-muted-foreground">
            {me
              ? `Đang nợ ${money(me.debt)}${me.overdue > 0 ? `, quá hạn ${money(me.overdue)}` : ""}${me.available != null ? `, còn được mua chịu ${money(me.available)}` : ""}`
              : ""}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ToggeTheme />
          <Button size="sm" variant="ghost" onClick={() => void logout()}>
            <LogOut className="size-4" /> Đăng xuất
          </Button>
        </div>
      </header>
      <nav className="flex gap-1 overflow-x-auto border-b px-2">
        {CRM_PORTAL_TABS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === k ? "border-primary font-semibold text-primary" : "border-transparent"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <main className="flex-1 overflow-y-auto p-3 md:p-4">
        {tab === "sell" && <SellOutTab />}
        {tab === "stock" && (
          <StockTab
            branches={me?.children ?? []}
            selfId={me?.distributor?.id}
          />
        )}
        {tab === "buy" && <CatalogTab />}
        {tab === "money" && <MoneyTab />}
      </main>
    </div>
  );
}
