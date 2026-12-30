import { RETURN_RESOLUTION, RETURN_STATUS, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  PromptDialog,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Check, CheckCheck, Eye, PackageCheck, X } from "lucide-react";
import { useState } from "react";

const EP = `${API}/sales-returns`;
const INV = [[`${EP}/pagination`], [`${API}/invoices/pagination`]];

/** Lập phiếu trả từ một đơn đã giao; chỉ trả trong số đã giao (QT-38), giá trả là giá thực bán (QT-37). */
export function ReturnDialog({
  order,
  onClose,
}: {
  order: any;
  onClose: () => void;
}) {
  const [qty, setQty] = useState<Record<string, string>>({});
  const [f, setF] = useState({ reason: "", resolution: "offset_debt" });
  const act = useAct([...INV, [`${API}/sales-orders/${order.id}`]]);
  const lines = (order.lines ?? []).filter(
    (l: any) => Number(l.deliveredQty) > 0,
  );
  const chosen = Object.entries(qty)
    .filter(([, v]) => Number(v) > 0)
    .map(([salesOrderLineId, v]) => ({ salesOrderLineId, qty: Number(v) }));
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Trả hàng của đơn ${order.code}`}
      description="Tiền trả tính theo giá thực bán sau mọi chiết khấu. Phiếu cần trưởng nhóm duyệt, kho nhận hàng rồi kế toán hoàn tất."
      disabled={!chosen.length || !f.reason}
      submitText="Lập phiếu trả"
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: { salesOrderId: order.id, ...f, lines: chosen },
        })
      }
    >
      <div className="rounded-md border text-sm">
        <div className="grid grid-cols-[1fr_90px_120px_120px] gap-2 border-b bg-muted/50 px-3 py-1.5 font-medium">
          <span>Hàng</span>
          <span className="text-right">Đã giao</span>
          <span className="text-right">Đơn giá thực</span>
          <span>Số trả</span>
        </div>
        {lines.map((l: any) => (
          <div
            key={l.id}
            className="grid grid-cols-[1fr_90px_120px_120px] items-center gap-2 border-b px-3 py-1.5 last:border-0"
          >
            <span>{l.description ?? l.product?.name}</span>
            <span className="text-right">{Number(l.deliveredQty)}</span>
            <span className="text-right">
              {money(Number(l.netAmount) / Number(l.qty))}
            </span>
            <Input
              type="number"
              className="h-8"
              value={qty[l.id] ?? ""}
              onChange={(e) => setQty({ ...qty, [l.id]: e.target.value })}
            />
          </div>
        ))}
        {!lines.length && (
          <div className="px-3 py-2 text-muted-foreground">
            Đơn chưa giao hàng nào
          </div>
        )}
      </div>
      <Field label="Cách xử lý">
        <NativeSelect
          value={f.resolution}
          onChange={(v) => setF({ ...f, resolution: v || "offset_debt" })}
          options={opts(RETURN_RESOLUTION)}
          placeholder="Trừ công nợ"
        />
      </Field>
      <Field label="Lý do" required>
        <Textarea
          rows={2}
          value={f.reason}
          onChange={(e) => setF({ ...f, reason: e.target.value })}
        />
      </Field>
    </FormDialog>
  );
}

function ReturnDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const r = data?.data;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={r ? `${r.code} — ${money(r.total)}` : "Phiếu trả"}
      wide
    >
      {r && (
        <>
          <div className="grid grid-cols-3 gap-2 text-sm">
            <div>
              Khách: <b>{r.customer?.name}</b>
            </div>
            <div>
              Đơn: <b>{r.salesOrder?.code}</b>
            </div>
            <div>
              <CrmTag items={RETURN_STATUS} code={r.status} />
            </div>
            <div>Xử lý: {RETURN_RESOLUTION[r.resolution]?.name}</div>
            <div>Duyệt: {r.approvedByName ?? "—"}</div>
            <div>Ngày: {dmy(r.requestDate)}</div>
          </div>
          <div className="text-sm">Lý do: {r.reason}</div>
          {r.qualityNote && (
            <div className="text-sm">Kho ghi nhận: {r.qualityNote}</div>
          )}
          <div className="rounded-md border text-sm">
            {(r.lines ?? []).map((l: any) => (
              <div
                key={l.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {l.description ?? l.product?.name} × {Number(l.qty)} @{" "}
                  {money(l.unitPrice)}
                </span>
                <span>
                  {money(l.netAmount)} + thuế {money(l.taxAmount)}
                </span>
              </div>
            ))}
          </div>
          <div className="text-sm">
            Tiền hàng {money(r.subtotal)} · Thuế {money(r.taxAmount)} ·{" "}
            <b>Tổng {money(r.total)}</b>
          </div>
        </>
      )}
    </FormDialog>
  );
}

type Quick = "draft" | "approved" | "received" | "all";
export default function SalesReturnPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("draft");
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: { status: quick === "all" ? undefined : quick },
  });
  const [view, setView] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<{
    r: any;
    kind: "reject" | "receive";
  } | null>(null);
  const act = useAct(INV);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "salesOrder",
      header: "Đơn",
      width: 130,
      body: (r) => r.salesOrder?.code,
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    { field: "reason", header: "Lý do", width: 220 },
    {
      field: "resolution",
      header: "Xử lý",
      width: 120,
      body: (r) => RETURN_RESOLUTION[r.resolution]?.name,
    },
    {
      field: "total",
      header: "Tiền trả (gồm thuế)",
      width: 150,
      body: (r) => money(r.total),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={RETURN_STATUS} code={r.status} />,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) => setView(r.id),
          },
          {
            key: "ap",
            icon: <Check className="size-3.5" />,
            tooltip: "Duyệt",
            severity: "success",
            visible: (r) => r.status === "draft",
            onClick: (r) =>
              act.mutate({ method: "put", url: `${EP}/${r.id}/approve` }),
          },
          {
            key: "rj",
            icon: <X className="size-3.5" />,
            tooltip: "Từ chối",
            severity: "danger",
            visible: (r) => ["draft", "approved"].includes(r.status),
            onClick: (r) => setPrompt({ r, kind: "reject" }),
          },
          {
            key: "rc",
            icon: <PackageCheck className="size-3.5" />,
            tooltip: "Kho đã nhận hàng (nối Kho vận thì tự cập nhật)",
            severity: "warning",
            visible: (r) => r.status === "approved",
            onClick: (r) => setPrompt({ r, kind: "receive" }),
          },
          {
            key: "cp",
            icon: <CheckCheck className="size-3.5" />,
            tooltip: "Hoàn tất (lập hóa đơn giảm)",
            severity: "success",
            visible: (r) => r.status === "received",
            onClick: (r) =>
              act.mutate({ method: "put", url: `${EP}/${r.id}/complete` }),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">
              Lập phiếu trả từ màn chi tiết đơn hàng.
            </span>
            <QuickFilters
              items={[
                ["draft", "Chờ duyệt"],
                ["approved", "Chờ kho nhận"],
                ["received", "Chờ hoàn tất"],
                ["all", "Tất cả"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
          </div>
        }
      />
      {view && <ReturnDetail id={view} onClose={() => setView(null)} />}
      {prompt && (
        <PromptDialog
          open
          destructive={prompt.kind === "reject"}
          onOpenChange={() => setPrompt(null)}
          title={
            prompt.kind === "reject"
              ? `Từ chối ${prompt.r.code}`
              : `Kho nhận hàng ${prompt.r.code}`
          }
          fields={[
            {
              name: "note",
              label:
                prompt.kind === "reject" ? "Lý do" : "Tình trạng hàng nhận",
              type: "textarea",
              required: true,
            },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${prompt.r.id}/${prompt.kind}`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
