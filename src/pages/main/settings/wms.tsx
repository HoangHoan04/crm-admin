import { enumLabel, WMS_EVENT_STATUS, WMS_EVENT_TYPE } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  InfoItem,
  PagedTable,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Eye, EyeOff, RefreshCw, Send } from "lucide-react";
import { useState } from "react";

const EP = `${API}/wms`;
type Box = "inbox" | "outbox";
type Quick = "open" | "all";

/** Tình trạng nối với Kho vận: xem sự kiện đi, đến; thử lại hoặc bỏ qua sự kiện lỗi. */
export default function WmsLinkPage() {
  const [box, setBox] = useState<Box>("inbox");
  const [quick, setQuick] = useState<Quick>("open");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [view, setView] = useState<any>(null);
  const status = useGet<{ data: any }>(`${EP}/status`);
  const s = status.data?.data;
  const { data, total, isLoading } = usePaged<any>(`${EP}/${box}/pagination`, {
    ...page,
    where: {
      status:
        quick === "all" ? undefined : box === "inbox" ? "failed" : "waiting",
      keyword: keyword || undefined,
    },
  });
  const act = useAct([
    [`${EP}/status`],
    [`${EP}/inbox/pagination`],
    [`${EP}/outbox/pagination`],
  ]);
  const post = (path: string, ids?: string[]) =>
    act.mutate({ method: "post", url: `${EP}/${path}`, body: { ids } });
  const reset = () => setPage({ ...page, skip: 0 });

  const columns: TableColumn<any>[] = [
    {
      field: "createdDate",
      header: "Lúc",
      width: 140,
      body: (r) => dmyhm(r.createdDate),
    },
    {
      field: "type",
      header: "Nội dung",
      width: 170,
      body: (r) => enumLabel(WMS_EVENT_TYPE, r.type) || r.type,
    },
    {
      field: "data",
      header: "Đối tượng",
      width: 220,
      body: (r) => r.data?.code ?? r.data?.wmsNo ?? r.key,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={WMS_EVENT_STATUS} code={r.status} />,
    },
    { field: "attempts", header: "Số lần", width: 80, align: "right" },
    {
      field: "lastError",
      header: "Lỗi gần nhất",
      width: 380,
      body: (r) => <span className="text-red-600">{r.lastError}</span>,
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              {s?.enabled ? "Đã nối Kho vận" : "Chưa nối Kho vận"}
            </CardTitle>
            {s?.enabled && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => post("sync-customers")}
              >
                <Send className="size-3.5" /> Gửi toàn bộ khách
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {s && !s.enabled && (
              <p className="text-sm text-muted-foreground">
                Đặt <code>WMS_API_URL</code> và <code>WMS_SECRET</code> trên máy
                chủ CRM rồi khởi động lại. Chưa nối thì CRM chạy riêng, giao
                hàng và tồn nhập tay.
              </p>
            )}
            {s?.enabled && (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
                <InfoItem label="Địa chỉ" value={s.url} />
                <InfoItem label="Chờ gửi" value={s.waiting} />
                <InfoItem label="Gửi lỗi" value={s.sendFailed} />
                <InfoItem label="Nhận lỗi" value={s.receiveFailed} />
                <InfoItem label="Gửi lần cuối" value={dmyhm(s.lastSentAt)} />
                <InfoItem
                  label="Nhận lần cuối"
                  value={dmyhm(s.lastReceivedAt)}
                />
              </div>
            )}
            {s?.enabled && s.unlinkedProducts > 0 && (
              <p className="mt-3 text-sm text-amber-700">
                {s.unlinkedProducts} hàng đang dùng chưa có ở Kho vận. Đơn có
                hàng này sẽ chờ tới khi Kho vận khai hàng cùng mã.
              </p>
            )}
          </CardContent>
        </Card>
        <PagedTable
          data={data}
          total={total}
          loading={isLoading}
          columns={columns}
          page={page}
          onPage={setPage}
          emptyText={
            quick === "open"
              ? "Không có sự kiện nào đang chờ"
              : "Chưa có sự kiện"
          }
          actions={[
            {
              key: "v",
              icon: <Eye className="size-3.5" />,
              tooltip: "Xem nội dung",
              severity: "info",
              onClick: setView,
            },
            {
              key: "r",
              icon: <RefreshCw className="size-3.5" />,
              tooltip: "Thử lại ngay",
              severity: "success",
              visible: (r) => ["failed", "waiting"].includes(r.status),
              onClick: (r) => post(`${box}/retry`, [r.id]),
            },
            {
              key: "s",
              icon: <EyeOff className="size-3.5" />,
              tooltip: "Bỏ qua, không xử lý nữa",
              severity: "secondary",
              visible: (r) => r.status === "failed",
              onClick: (r) => post("inbox/skip", [r.id]),
            },
          ]}
          toolbar={
            <div className="flex flex-wrap items-center gap-2">
              <QuickFilters
                items={[
                  ["inbox", "Từ Kho vận"],
                  ["outbox", "Gửi đi"],
                ]}
                value={box}
                onChange={(b) => {
                  setBox(b);
                  reset();
                }}
              />
              <QuickFilters
                items={[
                  ["open", "Đang chờ hoặc lỗi"],
                  ["all", "Tất cả"],
                ]}
                value={quick}
                onChange={(q) => {
                  setQuick(q);
                  reset();
                }}
              />
              <Input
                className="h-8 w-56"
                placeholder="Tìm mã đơn, mã hàng"
                value={keyword}
                onChange={(e) => {
                  setKeyword(e.target.value);
                  reset();
                }}
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => post(`${box}/retry`)}
              >
                <RefreshCw className="size-3.5" /> Thử lại tất cả
              </Button>
            </div>
          }
        />
      </div>
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {view && (enumLabel(WMS_EVENT_TYPE, view.type) || view.type)}
            </DialogTitle>
          </DialogHeader>
          <pre className="max-h-[60vh] overflow-auto rounded bg-muted p-3 text-xs">
            {JSON.stringify(view?.data, null, 2)}
          </pre>
        </DialogContent>
      </Dialog>
    </BaseView>
  );
}
