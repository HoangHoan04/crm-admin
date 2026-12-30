import {
  PAYMENT_KIND,
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  opts,
} from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  downloadFile,
  Field,
  FormDialog,
  money,
  monthStart,
  NativeSelect,
  PagedTable,
  PromptDialog,
  QuickFilters,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useToast } from "@/store/toastStore";
import { Ban, Eye, FileSpreadsheet, Link2, Plus } from "lucide-react";
import { useMemo, useState } from "react";

const EP = `${API}/payments`;
const INV = [
  [`${EP}/pagination`],
  [`${API}/invoices/pagination`],
  [`${API}/invoices/aging`],
];

/** Bảng gắn tiền vào từng hóa đơn còn nợ (QT-39). */
export function AllocationEditor({
  customerId,
  amount,
  value,
  onChange,
}: {
  customerId: string;
  amount: number;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  const { data } = useGet<any>(`${EP}/open-invoices/${customerId}`);
  const rows: any[] = data?.data ?? [];
  const used = Object.values(value).reduce((s, v) => s + Number(v || 0), 0);
  const fillOldest = () => {
    let left = amount;
    const next: Record<string, string> = {};
    for (const r of [...rows].sort((a, b) =>
      String(a.dueDate).localeCompare(String(b.dueDate)),
    )) {
      if (left <= 0) break;
      const x = Math.min(left, Number(r.outstanding));
      next[r.id] = String(Math.round(x * 100) / 100);
      left -= x;
    }
    onChange(next);
  };
  return (
    <div className="rounded-md border text-sm">
      <div className="flex items-center justify-between border-b bg-muted/50 px-3 py-1.5">
        <span className="font-medium">Gắn vào hóa đơn còn nợ</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={fillOldest}
          disabled={!amount}
        >
          Gắn hóa đơn đến hạn sớm nhất trước
        </Button>
      </div>
      {rows.map((r) => (
        <div
          key={r.id}
          className="grid grid-cols-[1fr_110px_140px_150px] items-center gap-2 border-b px-3 py-1.5 last:border-0"
        >
          <span>
            {r.code}
            {r.invoiceNo ? ` · số ${r.invoiceNo}` : ""}
          </span>
          <span>Hạn {dmy(r.dueDate)}</span>
          <span className="text-right">Còn {money(r.outstanding)}</span>
          <Input
            type="number"
            className="h-8"
            value={value[r.id] ?? ""}
            onChange={(e) => onChange({ ...value, [r.id]: e.target.value })}
          />
        </div>
      ))}
      {!rows.length && (
        <div className="px-3 py-2 text-muted-foreground">
          Khách không còn hóa đơn nợ; toàn bộ sẽ ghi là trả trước.
        </div>
      )}
      <div className="flex justify-between px-3 py-1.5 text-muted-foreground">
        <span>Đã gắn {money(used)}</span>
        <span className={used > amount ? "text-red-600" : ""}>
          Trả trước (chưa gắn) {money(Math.max(0, amount - used))}
        </span>
      </div>
    </div>
  );
}

export function PaymentDialog({
  open,
  onOpenChange,
  customer,
  salesOrderId,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  customer?: { id: string; name: string };
  salesOrderId?: string;
}) {
  const [who, setWho] = useState<{ id: string; name: string } | null>(
    customer ?? null,
  );
  const [f, setF] = useState({
    amount: "",
    receivedDate: today(),
    method: "transfer",
    reference: "",
    note: "",
  });
  const [alloc, setAlloc] = useState<Record<string, string>>({});
  const act = useAct(INV);
  const amount = Number(f.amount || 0);
  const allocations = useMemo(
    () =>
      Object.entries(alloc)
        .filter(([, v]) => Number(v) > 0)
        .map(([invoiceId, v]) => ({ invoiceId, amount: Number(v) })),
    [alloc],
  );
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      wide
      title={salesOrderId ? "Thu tiền cọc cho đơn" : "Ghi phiếu thu"}
      description={
        salesOrderId
          ? "Tiền cọc được giữ là trả trước của đơn này và tự gắn vào hóa đơn khi kế toán ghi số."
          : "Mỗi khoản thu gắn vào hóa đơn cụ thể; phần dư là tiền trả trước. Không cộng gộp vào một con số tổng."
      }
      disabled={!who || amount <= 0}
      submitText="Ghi phiếu thu"
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: {
            customerId: who!.id,
            amount,
            receivedDate: f.receivedDate,
            method: f.method,
            reference: f.reference || undefined,
            note: f.note || undefined,
            salesOrderId,
            allocations: salesOrderId ? undefined : allocations,
            autoAllocate: false,
          },
        })
      }
    >
      <Field label="Khách hàng" required>
        {customer ? (
          <div className="rounded-md border px-3 py-2 text-sm font-medium">
            {customer.name}
          </div>
        ) : (
          <SubjectPicker
            type="customer"
            value={who}
            onChange={(v) => {
              setWho(v);
              setAlloc({});
            }}
          />
        )}
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Số tiền" required>
          <Input
            type="number"
            value={f.amount}
            onChange={(e) => setF({ ...f, amount: e.target.value })}
          />
        </Field>
        <Field label="Ngày nhận">
          <Input
            type="date"
            value={f.receivedDate}
            onChange={(e) => setF({ ...f, receivedDate: e.target.value })}
          />
        </Field>
        <Field label="Hình thức">
          <NativeSelect
            value={f.method}
            onChange={(v) => setF({ ...f, method: v || "transfer" })}
            options={opts(PAYMENT_METHOD).filter((o) => o.value !== "offset")}
            placeholder="Chuyển khoản"
          />
        </Field>
      </div>
      <Field label="Số chứng từ ngân hàng / nội dung chuyển khoản">
        <Input
          value={f.reference}
          onChange={(e) => setF({ ...f, reference: e.target.value })}
        />
      </Field>
      {who && !salesOrderId && (
        <AllocationEditor
          customerId={who.id}
          amount={amount}
          value={alloc}
          onChange={setAlloc}
        />
      )}
    </FormDialog>
  );
}

function PaymentDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const p = data?.data;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={p ? `${p.code} — ${money(p.amount)}` : "Phiếu thu"}
    >
      {p && (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              Khách: <b>{p.customer?.name}</b>
            </div>
            <div>Ngày: {dmy(p.receivedDate)}</div>
            <div>Hình thức: {PAYMENT_METHOD[p.method]?.name}</div>
            <div>Chứng từ: {p.reference ?? "—"}</div>
            <div>
              Chưa gắn: <b>{money(p.unallocatedAmount)}</b>
            </div>
          </div>
          <div className="rounded-md border text-sm">
            {(p.allocations ?? []).map((a: any) => (
              <div
                key={a.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {a.invoice?.code}
                  {a.invoice?.invoiceNo
                    ? ` · số ${a.invoice.invoiceNo}`
                    : ""} · {dmy(a.allocatedDate)}
                </span>
                <span>{money(a.amount)}</span>
              </div>
            ))}
            {!p.allocations?.length && (
              <div className="px-3 py-2 text-muted-foreground">
                Chưa gắn hóa đơn nào
              </div>
            )}
          </div>
        </>
      )}
    </FormDialog>
  );
}

function AllocateDialog({ p, onClose }: { p: any; onClose: () => void }) {
  const [alloc, setAlloc] = useState<Record<string, string>>({});
  const act = useAct(INV);
  const allocations = Object.entries(alloc)
    .filter(([, v]) => Number(v) > 0)
    .map(([invoiceId, v]) => ({ invoiceId, amount: Number(v) }));
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Gắn tiền trả trước của ${p.code}`}
      description={`Còn ${money(p.unallocatedAmount)} chưa gắn.`}
      disabled={!allocations.length}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${EP}/${p.id}/allocate`,
          body: { allocations, autoAllocate: false },
        })
      }
    >
      <AllocationEditor
        customerId={p.customerId}
        amount={Number(p.unallocatedAmount)}
        value={alloc}
        onChange={setAlloc}
      />
    </FormDialog>
  );
}

/** Xuất bút toán hóa đơn và thu chi để kế toán nhập vào phần mềm kế toán. */
function ExportDialog({ onClose }: { onClose: () => void }) {
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(today());
  const { showToast } = useToast();
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Xuất bút toán"
      description="Gồm hóa đơn đã ghi số, hóa đơn giảm và phiếu thu chi trong kỳ. Bán tại quầy và đơn sàn không nằm trong tệp này."
      submitText="Tải tệp Excel"
      disabled={!from || !to || from > to}
      onSubmit={async () => {
        try {
          const r: any = await rootApiService.post(
            `${API}/accounting-exports`,
            { from, to },
          );
          if (!r.data.rows) {
            showToast({
              type: "info",
              title: "Không có dữ liệu",
              message: "Kỳ này chưa có hóa đơn hoặc phiếu thu nào.",
            });
            throw new Error("empty");
          }
          downloadFile(r.data);
        } catch (e: any) {
          if (e?.message !== "empty")
            showToast({ type: "error", title: "Lỗi", message: e?.message });
          throw e;
        }
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Từ ngày" required>
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </Field>
        <Field label="Đến ngày" required>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </Field>
      </div>
    </FormDialog>
  );
}

type Quick = "all" | "unallocated" | "refund";
export default function PaymentPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("all");
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      hasUnallocated: quick === "unallocated" || undefined,
      kind: quick === "refund" ? "refund" : undefined,
    },
  });
  const [open, setOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const [alloc, setAlloc] = useState<any>(null);
  const [cancel, setCancel] = useState<any>(null);
  const act = useAct(INV);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "kind",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={PAYMENT_KIND} code={r.kind} />,
    },
    {
      field: "receivedDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.receivedDate),
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    {
      field: "amount",
      header: "Số tiền",
      width: 140,
      body: (r) => money(r.amount),
    },
    {
      field: "unallocatedAmount",
      header: "Trả trước chưa gắn",
      width: 150,
      body: (r) =>
        Number(r.unallocatedAmount) > 0 ? (
          <b className="text-amber-600">{money(r.unallocatedAmount)}</b>
        ) : (
          "—"
        ),
    },
    {
      field: "method",
      header: "Hình thức",
      width: 120,
      body: (r) => PAYMENT_METHOD[r.method]?.name ?? r.method,
    },
    { field: "reference", header: "Chứng từ", width: 140 },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) => <CrmTag items={PAYMENT_STATUS} code={r.status} />,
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
            key: "a",
            icon: <Link2 className="size-3.5" />,
            tooltip: "Gắn vào hóa đơn",
            severity: "success",
            visible: (r) =>
              r.status === "posted" && Number(r.unallocatedAmount) > 0,
            onClick: setAlloc,
          },
          {
            key: "c",
            icon: <Ban className="size-3.5" />,
            tooltip: "Hủy phiếu",
            severity: "danger",
            visible: (r) => r.status === "posted",
            onClick: setCancel,
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Ghi phiếu thu
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setExporting(true)}
            >
              <FileSpreadsheet className="size-3.5" /> Xuất bút toán
            </Button>
            <QuickFilters
              items={[
                ["all", "Tất cả"],
                ["unallocated", "Còn trả trước"],
                ["refund", "Phiếu chi hoàn"],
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
      {exporting && <ExportDialog onClose={() => setExporting(false)} />}
      {open && <PaymentDialog open onOpenChange={setOpen} />}
      {view && <PaymentDetail id={view} onClose={() => setView(null)} />}
      {alloc && <AllocateDialog p={alloc} onClose={() => setAlloc(null)} />}
      {cancel && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setCancel(null)}
          title={`Hủy ${cancel.code}`}
          description="Các khoản đã gắn vào hóa đơn sẽ được gỡ ra. Khoản đã tính vào kỳ hoa hồng đã khóa thì không hủy được."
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
