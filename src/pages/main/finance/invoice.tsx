import {
  INVOICE_KIND,
  INVOICE_STATUS,
  opts,
  PAYMENT_METHOD,
} from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  PromptDialog,
  QuickFilters,
  StatTiles,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Ban, Eye, FileCheck2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/invoices`;

export function InvoiceStatusTag({ i }: { i: any }) {
  if (i.kind === "credit_note" && i.status === "issued")
    return <span className="text-sm text-green-700">Đã ghi số</span>;
  return <CrmTag items={INVOICE_STATUS} code={i.status} />;
}

export function InvoiceDetail({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const i = data?.data;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={
        i
          ? `${i.code}${i.invoiceNo ? ` · số ${i.invoiceSymbol ?? ""} ${i.invoiceNo}` : ""}`
          : "Hóa đơn"
      }
      wide
    >
      {i && (
        <>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              Khách: <b>{i.customer?.name}</b>
            </div>
            <div>
              Đơn: <b>{i.salesOrder?.code ?? "—"}</b>
            </div>
            <div>
              <CrmTag items={INVOICE_KIND} code={i.kind} />{" "}
              <CrmTag items={INVOICE_STATUS} code={i.status} />
            </div>
            <div>Ngày giao: {dmy(i.deliveryDate)}</div>
            <div>Ngày hóa đơn: {dmy(i.invoiceDate)}</div>
            <div>
              Hạn thanh toán:{" "}
              <b className={i.daysOverdue > 0 ? "text-red-600" : ""}>
                {dmy(i.dueDate)}
                {i.daysOverdue > 0 ? ` (quá ${i.daysOverdue} ngày)` : ""}
              </b>
            </div>
          </div>
          <div className="rounded-md border text-sm">
            <div className="grid grid-cols-[1fr_80px_130px_70px_140px] gap-2 border-b bg-muted/50 px-3 py-1.5 font-medium">
              <span>Hàng</span>
              <span className="text-right">SL</span>
              <span className="text-right">Đơn giá thực</span>
              <span className="text-right">Thuế</span>
              <span className="text-right">Thành tiền</span>
            </div>
            {(i.lines ?? []).map((l: any) => (
              <div
                key={l.id}
                className="grid grid-cols-[1fr_80px_130px_70px_140px] gap-2 border-b px-3 py-1.5 last:border-0"
              >
                <span>{l.description ?? l.product?.name}</span>
                <span className="text-right">{Number(l.qty)}</span>
                <span className="text-right">{money(l.unitPrice)}</span>
                <span className="text-right">{Number(l.taxRate)}%</span>
                <span className="text-right">{money(l.netAmount)}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-3 text-sm">
            <div>
              Tiền hàng: <b>{money(i.subtotal)}</b>
            </div>
            <div>
              Thuế: <b>{money(i.taxAmount)}</b>
            </div>
            <div>
              Tổng: <b>{money(i.total)}</b>
            </div>
            <div>
              Đã giảm: <b>{money(i.creditedAmount)}</b>
            </div>
            <div>
              Đã thu: <b className="text-green-700">{money(i.paidAmount)}</b>
            </div>
            <div>
              Còn phải thu:{" "}
              <b className="text-red-600">{money(i.outstanding)}</b>
            </div>
          </div>
          <div className="text-sm font-medium">Tiền đã gắn vào hóa đơn</div>
          <div className="rounded-md border text-sm">
            {(i.allocations ?? []).map((a: any) => (
              <div
                key={a.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {a.payment?.code} · {dmy(a.allocatedDate)} ·{" "}
                  {PAYMENT_METHOD[a.payment?.method]?.name ?? a.payment?.method}
                </span>
                <span>{money(a.amount)}</span>
              </div>
            ))}
            {!i.allocations?.length && (
              <div className="px-3 py-2 text-muted-foreground">Chưa thu</div>
            )}
          </div>
          {i.credits?.length > 0 && (
            <div className="text-sm">
              Hóa đơn giảm:{" "}
              {i.credits
                .map((c: any) => `${c.code} (${money(c.total)})`)
                .join(", ")}
            </div>
          )}
          {i.notes?.length > 0 && (
            <div className="text-sm">
              <div className="font-medium">Ghi chú thu nợ</div>
              {i.notes.map((n: any) => (
                <div key={n.id} className="text-muted-foreground">
                  {dmyhm(n.createdDate)} · {n.authorName}: {n.note}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </FormDialog>
  );
}

type Quick = "requested" | "open" | "overdue" | "all";
export default function InvoicePage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("requested");
  const [kind, setKind] = useState("");
  const [kw, setKw] = useState("");
  const where = {
    keyword: kw || undefined,
    kind: kind || undefined,
    status: quick === "requested" ? "requested" : undefined,
    openOnly: quick === "open" || undefined,
    overdue: quick === "overdue" || undefined,
  };
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where,
  });
  const { total: nReq } = usePaged<any>(`${EP}/pagination`, {
    skip: 0,
    take: 1,
    where: { status: "requested" },
  });
  const { total: nOver } = usePaged<any>(`${EP}/pagination`, {
    skip: 0,
    take: 1,
    where: { overdue: true },
  });
  const [view, setView] = useState<string | null>(null);
  const [issue, setIssue] = useState<any>(null);
  const [cancel, setCancel] = useState<any>(null);
  const act = useAct([[`${EP}/pagination`]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "invoiceNo",
      header: "Số hóa đơn",
      width: 140,
      body: (r) =>
        r.invoiceNo ? (
          `${r.invoiceSymbol ?? ""} ${r.invoiceNo}`
        ) : (
          <span className="text-amber-600">Chưa ghi số</span>
        ),
    },
    {
      field: "kind",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={INVOICE_KIND} code={r.kind} />,
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    {
      field: "salesOrder",
      header: "Đơn",
      width: 130,
      body: (r) => r.salesOrder?.code,
    },
    {
      field: "total",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.total),
    },
    {
      field: "outstanding",
      header: "Còn phải thu",
      width: 140,
      body: (r) => <b>{money(r.outstanding)}</b>,
    },
    {
      field: "dueDate",
      header: "Hạn",
      width: 140,
      body: (r) => (
        <span className={r.daysOverdue > 0 ? "font-semibold text-red-600" : ""}>
          {dmy(r.dueDate)}
          {r.daysOverdue > 0 ? ` · quá ${r.daysOverdue}n` : ""}
        </span>
      ),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 130,
      body: (r) => <CrmTag items={INVOICE_STATUS} code={r.status} />,
    },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          {
            label: "Đề nghị chờ ghi số",
            value: nReq,
            tone: nReq ? "text-amber-600" : "",
            onClick: () => setQuick("requested"),
            active: quick === "requested",
          },
          {
            label: "Quá hạn",
            value: nOver,
            tone: nOver ? "text-red-600" : "",
            onClick: () => setQuick("overdue"),
            active: quick === "overdue",
          },
        ]}
      />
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
            key: "is",
            icon: <FileCheck2 className="size-3.5" />,
            tooltip: "Ghi số hóa đơn điện tử",
            severity: "success",
            visible: (r) => r.status === "requested",
            onClick: setIssue,
          },
          {
            key: "cc",
            icon: <Ban className="size-3.5" />,
            tooltip: "Hủy đề nghị",
            severity: "danger",
            visible: (r) => r.status === "requested",
            onClick: setCancel,
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <QuickFilters
              items={[
                ["requested", "Chờ ghi số"],
                ["open", "Còn phải thu"],
                ["overdue", "Quá hạn"],
                ["all", "Tất cả"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <NativeSelect
              value={kind}
              onChange={setKind}
              options={opts(INVOICE_KIND)}
              placeholder="Mọi loại"
            />
            <Input
              className="h-8 w-56"
              placeholder="Tìm mã, số hóa đơn, khách"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
            />
          </div>
        }
      />
      {view && <InvoiceDetail id={view} onClose={() => setView(null)} />}
      {issue && (
        <PromptDialog
          open
          onOpenChange={() => setIssue(null)}
          title={`Ghi số hóa đơn cho ${issue.code}`}
          description={`Hàng đã giao ${dmy(issue.deliveryDate)}; hóa đơn lập theo thời điểm giao hàng. Tổng ${money(issue.total)}. Hạn thanh toán tính từ ngày hóa đơn theo điều khoản của đơn; tiền cọc tự gắn vào.`}
          fields={[
            {
              name: "invoiceSymbol",
              label: "Ký hiệu",
              type: "text",
              placeholder: "1C26TAA",
            },
            {
              name: "invoiceNo",
              label: "Số hóa đơn",
              type: "text",
              required: true,
            },
            {
              name: "invoiceDate",
              label: "Ngày hóa đơn",
              type: "date",
              required: true,
              defaultValue: issue.deliveryDate ?? today(),
            },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${issue.id}/issue`,
              body: {
                invoiceNo: v.invoiceNo,
                invoiceSymbol: v.invoiceSymbol || undefined,
                invoiceDate: v.invoiceDate,
              },
            })
          }
        />
      )}
      {cancel && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setCancel(null)}
          title={`Hủy đề nghị ${cancel.code}`}
          fields={[
            { name: "note", label: "Lý do", type: "textarea", required: true },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${cancel.id}/cancel`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
