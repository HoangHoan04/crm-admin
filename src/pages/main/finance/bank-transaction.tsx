import { BANK_TX_STATUS, MATCH_CONFIDENCE } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  money,
  PagedTable,
  PromptDialog,
  QuickFilters,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, usePaged } from "@/hooks/_api";
import { Check, EyeOff, FileUp, Undo2 } from "lucide-react";
import { useState } from "react";
import { AllocationEditor } from "./payment";

const EP = `${API}/bank-transactions`;
const INV = [
  [`${EP}/pagination`],
  [`${API}/payments/pagination`],
  [`${API}/invoices/pagination`],
  [`${API}/invoices/aging`],
];

function ImportDialog({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [accountNumber, setAccount] = useState("");
  const [bankName, setBank] = useState("");
  const act = useAct([[`${EP}/pagination`]]);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Nhập sao kê ngân hàng"
      description="Tệp .xlsx hoặc .csv tải từ ngân hàng, có cột ngày, nội dung và số tiền (hoặc ghi nợ, ghi có). Nhập lại cùng tệp không tạo trùng."
      submitText="Nhập"
      disabled={!file || !accountNumber.trim()}
      onSubmit={() => {
        const body = new FormData();
        body.append("file", file!);
        body.append("accountNumber", accountNumber);
        body.append("bankName", bankName);
        return act.mutate({
          method: "post",
          url: `${EP}/import`,
          body,
          timeout: 120_000,
        });
      }}
    >
      <Field label="Tệp sao kê" required>
        <Input
          type="file"
          accept=".xlsx,.csv"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Số tài khoản" required>
          <Input
            value={accountNumber}
            onChange={(e) => setAccount(e.target.value)}
          />
        </Field>
        <Field label="Ngân hàng">
          <Input value={bankName} onChange={(e) => setBank(e.target.value)} />
        </Field>
      </div>
    </FormDialog>
  );
}

/** Xác nhận một khoản tiền vào thành phiếu thu. Gợi ý chỉ điền sẵn, người dùng quyết định. */
function ConfirmDialog({ tx, onClose }: { tx: any; onClose: () => void }) {
  const amount = Number(tx.amount);
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [order, setOrder] = useState<{ id: string; label: string } | null>(
    null,
  );
  const [alloc, setAlloc] = useState<Record<string, string>>({});
  const act = useAct(INV);
  const pick = (g: any) => {
    setWho({ id: g.customerId, name: g.customerName });
    setOrder(g.salesOrderId ? { id: g.salesOrderId, label: g.label } : null);
    setAlloc(
      g.invoiceId
        ? { [g.invoiceId]: String(Math.min(amount, g.outstanding ?? amount)) }
        : {},
    );
  };
  const allocations = Object.entries(alloc)
    .filter(([, v]) => Number(v) > 0)
    .map(([invoiceId, v]) => ({ invoiceId, amount: Number(v) }));
  const used = allocations.reduce((s, a) => s + a.amount, 0);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Ghi phiếu thu ${money(amount)}`}
      description={`${dmyhm(tx.transactedAt)} · ${tx.content || "không có nội dung"}`}
      submitText="Ghi phiếu thu"
      disabled={!who || used > amount}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${EP}/${tx.id}/confirm`,
          body: {
            customerId: who!.id,
            salesOrderId: order?.id,
            allocations: order ? undefined : allocations,
            autoAllocate: false,
          },
        })
      }
    >
      {tx.existingPayment && (
        <p className="rounded-md border border-amber-300 p-2 text-sm text-amber-700">
          Phiếu thu {tx.existingPayment} đã ghi cùng số chứng từ và số tiền này.
          Nếu đúng là một khoản, bạn đóng lại và chọn Bỏ qua.
        </p>
      )}
      {tx.suggestions?.length > 0 && (
        <Field label="Gợi ý">
          <div className="rounded-md border text-sm">
            {tx.suggestions.map((g: any) => (
              <button
                key={g.invoiceId ?? g.salesOrderId}
                type="button"
                onClick={() => pick(g)}
                className="flex w-full items-center justify-between gap-2 border-b px-3 py-2 text-left last:border-0 hover:bg-muted"
              >
                <span>
                  <b>{g.label}</b> · {g.customerName}
                  <span className="block text-xs text-muted-foreground">
                    {g.reason}
                  </span>
                </span>
                <CrmTag items={MATCH_CONFIDENCE} code={g.confidence} />
              </button>
            ))}
          </div>
        </Field>
      )}
      <Field label="Khách hàng" required>
        <SubjectPicker
          type="customer"
          value={who}
          onChange={(v) => {
            setWho(v);
            setOrder(null);
            setAlloc({});
          }}
        />
      </Field>
      {order && (
        <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
          <span>
            Tiền cọc cho <b>{order.label}</b>
          </span>
          <Button size="sm" variant="ghost" onClick={() => setOrder(null)}>
            Không phải tiền cọc
          </Button>
        </div>
      )}
      {who && !order && (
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

type Quick = "new" | "matched" | "ignored" | "out";
export default function BankTransactionPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("new");
  const [keyword, setKeyword] = useState("");
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      status: quick === "out" ? undefined : quick,
      direction: quick === "out" ? "out" : quick === "new" ? "in" : undefined,
      keyword: keyword || undefined,
    },
  });
  const [importing, setImporting] = useState(false);
  const [confirm, setConfirm] = useState<any>(null);
  const [ignore, setIgnore] = useState<any>(null);
  const act = useAct(INV);
  const columns: TableColumn<any>[] = [
    {
      field: "transactedAt",
      header: "Thời điểm",
      width: 140,
      body: (r) => dmyhm(r.transactedAt),
    },
    {
      field: "amount",
      header: "Số tiền",
      width: 140,
      body: (r) => (
        <b className={r.direction === "in" ? "text-green-700" : "text-red-600"}>
          {r.direction === "in" ? "+" : "−"}
          {money(r.amount)}
        </b>
      ),
    },
    { field: "content", header: "Nội dung", width: 300 },
    {
      field: "suggestions",
      header: "Gợi ý",
      width: 260,
      body: (r) => {
        if (r.payment)
          return `${r.payment.code} · ${r.payment.customer?.name ?? ""}`;
        if (r.status === "ignored") return r.note;
        if (r.existingPayment)
          return (
            <span className="text-amber-700">
              Có thể trùng phiếu thu {r.existingPayment}
            </span>
          );
        const g = r.suggestions?.[0];
        return g ? (
          <span className="flex flex-col items-start gap-1">
            <span>
              {g.label} · {g.customerName}
            </span>
            <CrmTag items={MATCH_CONFIDENCE} code={g.confidence} />
          </span>
        ) : (
          "—"
        );
      },
    },
    {
      field: "accountNumber",
      header: "Tài khoản",
      width: 160,
      body: (r) => [r.bankName, r.accountNumber].filter(Boolean).join(" · "),
    },
    { field: "referenceCode", header: "Mã tham chiếu", width: 150 },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      body: (r) => <CrmTag items={BANK_TX_STATUS} code={r.status} />,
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
        emptyText="Chưa có giao dịch. Nhập sao kê, hoặc nối SePay để giao dịch tự về."
        actions={[
          {
            key: "c",
            icon: <Check className="size-3.5" />,
            tooltip: "Ghi phiếu thu",
            severity: "success",
            visible: (r) => r.status === "new" && r.direction === "in",
            onClick: setConfirm,
          },
          {
            key: "i",
            icon: <EyeOff className="size-3.5" />,
            tooltip: "Bỏ qua",
            severity: "secondary",
            visible: (r) => r.status === "new",
            onClick: setIgnore,
          },
          {
            key: "r",
            icon: <Undo2 className="size-3.5" />,
            tooltip: "Đưa về chờ xử lý",
            severity: "info",
            visible: (r) => r.status === "ignored",
            onClick: (r) =>
              act.mutate({ method: "put", url: `${EP}/${r.id}/restore` }),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setImporting(true)}>
              <FileUp className="size-3.5" /> Nhập sao kê
            </Button>
            <QuickFilters
              items={[
                ["new", "Tiền vào chờ xử lý"],
                ["matched", "Đã thành phiếu thu"],
                ["ignored", "Bỏ qua"],
                ["out", "Tiền ra"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <Input
              className="h-8 w-56"
              placeholder="Tìm nội dung, mã tham chiếu"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage({ ...page, skip: 0 });
              }}
            />
          </div>
        }
      />
      {importing && <ImportDialog onClose={() => setImporting(false)} />}
      {confirm && (
        <ConfirmDialog tx={confirm} onClose={() => setConfirm(null)} />
      )}
      {ignore && (
        <PromptDialog
          open
          onOpenChange={() => setIgnore(null)}
          title={`Bỏ qua giao dịch ${money(ignore.amount)}`}
          description="Dùng cho khoản không phải khách trả, ví dụ lãi tiền gửi, chuyển nội bộ, hoặc đã ghi phiếu thu bằng tay."
          fields={[
            { name: "note", label: "Lý do", type: "textarea", required: true },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${ignore.id}/ignore`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
