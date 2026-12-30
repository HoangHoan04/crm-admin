import ForceChangePassword from "@/components/common/ForceChangePassword";
import ToggeTheme from "@/components/common/ToggeTheme";
import { money } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { useGet } from "@/hooks/_api";
import { useAuthStore } from "@/store/authStore";
import { LogOut } from "lucide-react";
import { useState } from "react";
import CatalogTab from "./CatalogTab";
import InvoicesTab from "./InvoicesTab";
import MoneyTab from "./MoneyTab";
import OrdersTab from "./OrdersTab";
import SellOutTab from "./SellOutTab";
import StockTab from "./StockTab";
import SupportTab from "./SupportTab";
import WarrantyTab from "./WarrantyTab";
import {
  CUSTOMER_PORTAL,
  CUSTOMER_TABS,
  DISTRIBUTOR_TABS,
  PORTAL,
  type PortalTab,
} from "./_tabs";

/**
 * Cổng cho người ngoài công ty: khách thường xem đơn, công nợ, bảo hành và gửi yêu cầu (K-14);
 * nhà phân phối có thêm phần bán ra, tồn kho và đặt hàng (QT-83).
 */
export default function PortalPage() {
  const logout = useAuthStore((s) => s.logout);
  const { data, isLoading } = useGet<any>(`${CUSTOMER_PORTAL}/me`);
  const me = data?.data;
  const { data: dist } = useGet<any>(me?.isDistributor ? `${PORTAL}/me` : null);
  const d = dist?.data;
  const tabs = me?.isDistributor ? DISTRIBUTOR_TABS : CUSTOMER_TABS;
  const [picked, setTab] = useState<PortalTab | null>(null);
  const [warrantyId, setWarrantyId] = useState<string>();
  const tab = me ? (picked ?? tabs[0][0]) : null;
  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <ForceChangePassword />
      <header className="flex items-center justify-between gap-2 border-b px-4 py-2">
        <div className="min-w-0">
          <div className="truncate font-semibold">
            {me?.name ?? "Cổng khách hàng"}
          </div>
          <div className="text-xs text-muted-foreground">
            {me
              ? `Đang nợ ${money(me.debt)}${me.overdue > 0 ? `, quá hạn ${money(me.overdue)}` : ""}${d?.available != null ? `, còn được mua chịu ${money(d.available)}` : ""}`
              : ""}
          </div>
          {me?.owner && (
            <div className="text-xs text-muted-foreground">
              Phụ trách: {me.owner.fullName}
              {me.owner.phone && (
                <>
                  {" · "}
                  <a className="underline" href={`tel:${me.owner.phone}`}>
                    {me.owner.phone}
                  </a>
                </>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <ToggeTheme />
          <Button size="sm" variant="ghost" onClick={() => void logout()}>
            <LogOut className="size-4" /> Đăng xuất
          </Button>
        </div>
      </header>
      {me && (
        <nav className="flex gap-1 overflow-x-auto border-b px-2">
          {tabs.map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-current={tab === k ? "page" : undefined}
              onClick={() => setTab(k)}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === k ? "border-primary font-semibold text-primary" : "border-transparent"}`}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      <main className="flex-1 overflow-y-auto p-3 md:p-4">
        {!me && !isLoading && (
          <p className="p-6 text-center text-sm text-muted-foreground">
            Chưa mở được hồ sơ của bạn. Vui lòng tải lại trang hoặc liên hệ nhân
            viên phụ trách.
          </p>
        )}
        {tab === "sell" && <SellOutTab />}
        {tab === "stock" && (
          <StockTab branches={d?.children ?? []} selfId={d?.distributor?.id} />
        )}
        {tab === "buy" && <CatalogTab />}
        {tab === "money" && <MoneyTab />}
        {tab === "orders" && <OrdersTab />}
        {tab === "invoices" && <InvoicesTab />}
        {tab === "warranty" && (
          <WarrantyTab
            onRequest={(id) => {
              setWarrantyId(id);
              setTab("support");
            }}
          />
        )}
        {tab === "support" && (
          <SupportTab
            warrantyId={warrantyId}
            onUsed={() => setWarrantyId(undefined)}
          />
        )}
      </main>
    </div>
  );
}
