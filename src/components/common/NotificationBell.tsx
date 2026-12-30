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
import {
  disablePush,
  enablePush,
  pushState,
  type PushState,
} from "@/utils/webPush";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const EP = `${API}/notifications`;
const TO: Record<string, string> = {
  lead: "/sales/leads/detail/",
  opportunity: "/sales/opportunities/detail/",
  quotation: "/sales/quotations/detail/",
  sales_order: "/sales/orders/detail/",
  ticket: "/support/tickets/detail/",
  customer: "/customers/list/detail/",
  inbox: "/support/inbox?id=",
};
const LIST: Record<string, string> = {
  activity: "/engagement/activities",
  call: "/calls/logs",
  distributor_order: "/channels/distributor-orders",
  marketplace_settlement: "/channels/settlements",
};

const pathOf = (refType?: string | null, refId?: string | null) =>
  refType
    ? TO[refType] && refId
      ? TO[refType] + refId
      : LIST[refType]
    : undefined;

/** Bật, tắt thông báo của trình duyệt trên máy này. */
function BrowserPush() {
  const [state, setState] = useState<PushState | "error" | null>(null);
  useEffect(() => {
    pushState()
      .then(setState)
      .catch(() => setState("error"));
  }, []);
  if (!state || state === "unsupported" || state === "off-server") return null;
  if (state === "denied")
    return (
      <p className="border-b px-3 py-2 text-xs text-muted-foreground">
        Trình duyệt đang chặn thông báo của trang này. Mở biểu tượng ổ khóa cạnh
        địa chỉ trang để cho phép lại.
      </p>
    );
  const on = state === "on";
  return (
    <button
      type="button"
      className="w-full border-b px-3 py-2 text-left text-xs text-primary hover:bg-muted"
      onClick={() =>
        (on ? disablePush().then(() => "off" as const) : enablePush())
          .then(setState)
          .catch(() => setState("error"))
      }
    >
      {on
        ? "Tắt thông báo trên trình duyệt này"
        : state === "error"
          ? "Chưa bật được thông báo, bấm để thử lại"
          : "Bật thông báo trên trình duyệt này, kể cả khi không mở trang"}
    </button>
  );
}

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
  const [params, setParams] = useSearchParams();
  const openNotice = useCallback(
    (d: {
      refType?: string | null;
      refId?: string | null;
      id?: string | null;
    }) => {
      const path = pathOf(d.refType, d.refId);
      if (path) nav(path, { replace: true });
      if (d.id)
        void rootApiService
          .put(`${EP}/${d.id}/read`)
          .then(() =>
            qc.invalidateQueries({ queryKey: [`${EP}/unread-count`] }),
          )
          .catch(() => {});
    },
    [nav, qc],
  );
  // Bấm thông báo của trình duyệt: trang mới mở nhận tham số, trang đang mở nhận tin nhắn.
  useEffect(() => {
    const id = params.get("notice");
    if (!id) return;
    const d = { id, refType: params.get("ref"), refId: params.get("id") };
    setParams({}, { replace: true });
    openNotice(d);
  }, [params, setParams, openNotice]);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const on = (e: MessageEvent) => {
      if (e.data?.type === "notice") openNotice(e.data);
    };
    navigator.serviceWorker.addEventListener("message", on);
    return () => navigator.serviceWorker.removeEventListener("message", on);
  }, [openNotice]);
  const click = async (x: any) => {
    setOpen(false);
    const path = pathOf(x.refType, x.refId);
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
        {open && <BrowserPush />}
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
