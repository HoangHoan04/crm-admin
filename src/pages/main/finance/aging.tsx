import { COLLECTION_NOTE, opts } from "@/common/enums";
import {
  API,
  dmy,
  dmyhm,
  EmployeeSelect,
  Field,
  FormDialog,
  money,
  NativeSelect,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import { BellRing, FileText } from "lucide-react";
import { useState } from "react";

const EP = `${API}/invoices`;

/** Đối chiếu công nợ một khách: số dư đầu, phát sinh, số dư cuối; kèm ghi chú thu nợ. */
export function StatementDialog({
  customer,
  onClose,
}: {
  customer: { id: string; name: string };
  onClose: () => void;
}) {
  const [range, setRange] = useState({ from: "", to: "" });
  const qs = new URLSearchParams({
    ...(range.from && { from: range.from }),
    ...(range.to && { to: range.to }),
  }).toString();
  const { data } = useGet<any>(
    `${EP}/statement/${customer.id}${qs ? `?${qs}` : ""}`,
  );
  const { data: notes } = useGet<any>(`${EP}/notes/${customer.id}`);
  const st = data?.data;
  const [n, setN] = useState({
    noteType: "call",
    note: "",
    promiseDate: "",
    promiseAmount: "",
  });
  const act = useAct([[`${EP}/notes/${customer.id}`]], () =>
    setN({ noteType: "call", note: "", promiseDate: "", promiseAmount: "" }),
  );
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Đối chiếu công nợ — ${customer.name}`}
    >
      <div className="flex gap-2">
        <Input
          type="date"
          className="h-8 w-40"
          value={range.from}
          onChange={(e) => setRange({ ...range, from: e.target.value })}
        />
        <Input
          type="date"
          className="h-8 w-40"
          value={range.to}
          onChange={(e) => setRange({ ...range, to: e.target.value })}
        />
        <Button size="sm" variant="outline" onClick={() => window.print()}>
          In
        </Button>
      </div>
      {st && (
        <div className="rounded-md border text-sm">
          <div className="flex justify-between border-b bg-muted/50 px-3 py-1.5">
            <span>Số dư đầu kỳ</span>
            <b>{money(st.opening)}</b>
          </div>
          <div className="grid grid-cols-[100px_130px_1fr_120px_120px_130px] gap-2 border-b px-3 py-1.5 font-medium">
            <span>Ngày</span>
            <span>Chứng từ</span>
            <span>Nội dung</span>
            <span className="text-right">Phát sinh nợ</span>
            <span className="text-right">Đã trả</span>
            <span className="text-right">Số dư</span>
          </div>
          {st.lines.map((l: any, i: number) => (
            <div
              key={i}
              className="grid grid-cols-[100px_130px_1fr_120px_120px_130px] gap-2 border-b px-3 py-1.5 last:border-0"
            >
              <span>{dmy(l.d)}</span>
              <span>{l.code}</span>
              <span>
                {l.type}
                {l.ref ? ` · ${l.ref}` : ""}
              </span>
              <span className="text-right">
                {l.debit ? money(l.debit) : ""}
              </span>
              <span className="text-right">
                {l.credit ? money(l.credit) : ""}
              </span>
              <span className="text-right">{money(l.balance)}</span>
            </div>
          ))}
          <div className="flex justify-between bg-muted/50 px-3 py-1.5">
            <span>Số dư cuối kỳ</span>
            <b>{money(st.closing)}</b>
          </div>
        </div>
      )}
      <div className="text-sm font-medium">Ghi chú thu nợ</div>
      <div className="grid grid-cols-[150px_1fr] gap-2">
        <NativeSelect
          value={n.noteType}
          onChange={(v) => setN({ ...n, noteType: v || "call" })}
          options={opts(COLLECTION_NOTE).filter((o) => o.value !== "auto")}
          placeholder="Gọi điện"
        />
        <Textarea
          rows={2}
          placeholder="Nội dung trao đổi"
          value={n.note}
          onChange={(e) => setN({ ...n, note: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <Field label="Khách hẹn trả ngày">
          <Input
            type="date"
            value={n.promiseDate}
            onChange={(e) => setN({ ...n, promiseDate: e.target.value })}
          />
        </Field>
        <Field label="Số tiền hẹn">
          <Input
            type="number"
            value={n.promiseAmount}
            onChange={(e) => setN({ ...n, promiseAmount: e.target.value })}
          />
        </Field>
        <Button
          className="self-end"
          disabled={!n.note}
          onClick={() =>
            act.mutate({
              method: "post",
              url: `${EP}/notes`,
              body: {
                customerId: customer.id,
                noteType: n.noteType,
                note: n.note,
                promiseDate: n.promiseDate || undefined,
                promiseAmount: n.promiseAmount
                  ? Number(n.promiseAmount)
                  : undefined,
              },
            })
          }
        >
          Ghi
        </Button>
      </div>
      <div className="text-sm">
        {(notes?.data ?? []).map((x: any) => (
          <div key={x.id} className="border-b py-1 last:border-0">
            <span className="text-muted-foreground">
              {dmyhm(x.createdDate)} · {x.authorName} ·{" "}
              {COLLECTION_NOTE[x.noteType]?.name}:
            </span>{" "}
            {x.note}
            {x.promiseDate && (
              <b>
                {" "}
                — hẹn {dmy(x.promiseDate)}
                {x.promiseAmount ? ` ${money(x.promiseAmount)}` : ""}
              </b>
            )}
          </div>
        ))}
      </div>
    </FormDialog>
  );
}

export default function AgingPage() {
  const [owner, setOwner] = useState("");
  const { data, isLoading } = useGet<any>(
    `${EP}/aging${owner ? `?ownerEmployeeId=${owner}` : ""}`,
  );
  const rows: any[] = data?.data ?? [];
  const t = data?.totals ?? {};
  const [st, setSt] = useState<any>(null);
  const [ran, setRan] = useState<string | null>(null);
  const act = useAct([[`${EP}/aging`]], (r) =>
    setRan(`Đã tạo ${r?.actions ?? 0} việc nhắc nợ.`),
  );
  const cell = (v: number, tone = "") =>
    v ? (
      <span className={tone}>{money(v)}</span>
    ) : (
      <span className="text-muted-foreground">—</span>
    );
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã KH", width: 120 },
    { field: "name", header: "Khách hàng", width: 230 },
    {
      field: "not_due",
      header: "Chưa đến hạn",
      width: 130,
      body: (r) => cell(r.not_due),
    },
    {
      field: "due_soon",
      header: "Đến hạn ≤5 ngày",
      width: 130,
      body: (r) => cell(r.due_soon, "text-amber-600"),
    },
    {
      field: "d1_30",
      header: "Quá 1–30 ngày",
      width: 130,
      body: (r) => cell(r.d1_30, "text-orange-600"),
    },
    {
      field: "d31_60",
      header: "Quá 31–60 ngày",
      width: 130,
      body: (r) => cell(r.d31_60, "text-red-600"),
    },
    {
      field: "over_60",
      header: "Quá trên 60 ngày",
      width: 130,
      body: (r) => cell(r.over_60, "font-semibold text-red-700"),
    },
    {
      field: "total",
      header: "Tổng nợ",
      width: 140,
      body: (r) => <b>{money(r.total)}</b>,
    },
    { field: "action", header: "Việc cần làm", width: 240 },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          { label: "Tổng phải thu", value: money(t.total) },
          {
            label: "Quá hạn",
            value: money(t.overdue),
            tone: t.overdue ? "text-red-600" : "",
          },
          { label: "Tỷ lệ quá hạn", value: `${t.overdueRate ?? 0}%` },
          {
            label: "Quá trên 60 ngày",
            value: money(t.over_60),
            tone: t.over_60 ? "text-red-700" : "",
          },
        ]}
      />
      <TableCustom<any>
        data={rows}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Không có công nợ"
        rowActions={[
          {
            key: "s",
            icon: <FileText className="size-3.5" />,
            tooltip: "Đối chiếu, ghi chú thu nợ",
            severity: "info",
            onClick: (r) => setSt({ id: r.customerId, name: r.name }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-64">
                <EmployeeSelect
                  value={owner}
                  onChange={setOwner}
                  placeholder="Mọi người phụ trách"
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  act.mutate({ method: "post", url: `${EP}/collection-run` })
                }
              >
                <BellRing className="size-3.5" /> Chạy nhắc nợ ngay
              </Button>
              {ran && (
                <span className="text-sm text-muted-foreground">{ran}</span>
              )}
              <span className="text-xs text-muted-foreground">
                Hệ thống tự nhắc lúc 8:05 hằng ngày; mỗi mốc chỉ tạo việc một
                lần.
              </span>
            </div>
          ),
        }}
      />
      {st && <StatementDialog customer={st} onClose={() => setSt(null)} />}
    </BaseView>
  );
}
