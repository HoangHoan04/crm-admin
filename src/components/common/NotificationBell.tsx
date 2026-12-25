import { API, dmyhm } from "@/components/crm";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import rootApiService from "@/services/api.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const EP = `${API}/notifications`;
const TO: Record<string, string> = {
  lead: "/sales/leads/detail/",
  opportunity: "/sales/opportunities/detail/",
  quotation: "/sales/quotations/detail/",
  sales_order: "/sales/orders/detail/",
  ticket: "/support/tickets/detail/",
  customer: "/customers/list/detail/",
};
const LIST: Record<string, string> = {
  activity: "/engagement/activities",
  call: "/calls/logs",
  distributor_order: "/channels/distributor-orders",
};

/** Chuông thông báo: số chưa đọc, danh sách mới nhất, bấm để mở đúng hồ sơ. */
export default function NotificationBell() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const count = useQuery<any>({
    queryKey: [`${EP}/unread-count`],
    queryFn: () => rootApiService.get(`${EP}/unread-count`),
    refetchInterval: 60_000,
  });
  const list = useQuery<any>({
    queryKey: [`${EP}/pagination`],
    queryFn: () =>
      rootApiService.post(`${EP}/pagination`, { skip: 0, take: 20, where: {} }),
    enabled: open,
  });
  const n = Number(count.data?.data?.count ?? count.data?.data ?? 0) || 0;
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: [`${EP}/unread-count`] });
    void qc.invalidateQueries({ queryKey: [`${EP}/pagination`] });
  };
  const click = async (x: any) => {
    setOpen(false);
    const path = TO[x.refType] ? TO[x.refType] + x.refId : LIST[x.refType];
    if (path) nav(path);
    if (!x.readAt) {
      await rootApiService.put(`${EP}/${x.id}/read`).catch(() => {});
      refresh();
    }
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="relative"
          title="Thông báo"
          aria-label={n ? `Thông báo, ${n} chưa đọc` : "Thông báo"}
        >
          <Bell className="size-4 text-primary" />
          {n > 0 && (
            <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
              {n > 99 ? "99+" : n}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <b className="text-sm">Thông báo</b>
          {n > 0 && (
            <button
              type="button"
              className="text-xs text-primary underline"
              onClick={() =>
                rootApiService
                  .put(`${EP}/read-all`)
                  .then(refresh)
                  .catch(() => {})
              }
            >
              Đánh dấu đã đọc hết
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {(list.data?.data ?? []).map((x: any) => (
            <button
              key={x.id}
              type="button"
              onClick={() => void click(x)}
              className={`block w-full border-b px-3 py-2 text-left text-sm hover:bg-muted ${x.readAt ? "" : "bg-primary/5"}`}
            >
              <div className={x.readAt ? "" : "font-semibold"}>{x.title}</div>
              {x.body && (
                <div className="text-xs text-muted-foreground">{x.body}</div>
              )}
              <div className="text-[11px] text-muted-foreground">
                {dmyhm(x.createdDate)}
              </div>
            </button>
          ))}
          {list.isSuccess && !list.data?.data?.length && (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Chưa có thông báo
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
