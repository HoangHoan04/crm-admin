import { LOYALTY_TYPE } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  Field,
  FormDialog,
  money,
  PagedTable,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Plus } from "lucide-react";
import { useState } from "react";

const EP = `${API}/loyalty`;

/** Số điểm của khách, dùng trong chi tiết khách hàng. */
export function LoyaltyBadge({ customerId }: { customerId: string }) {
  const { data } = useGet<any>(`${EP}/balance/${customerId}`);
  const b = data?.data ?? data;
  if (!b) return null;
  return (
    <span className="text-sm">
      <b>{b.points?.toLocaleString("vi-VN")}</b> điểm (= {money(b.value)})
      {b.expiringWithinMonth > 0 && (
        <span className="text-amber-600">
          {" "}
          · {b.expiringWithinMonth} điểm hết hạn trong 30 ngày
        </span>
      )}
    </span>
  );
}

function History({ customer }: { customer: { id: string; name: string } }) {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const q = usePaged<any>(`${EP}/history/${customer.id}`, page);
  const [adj, setAdj] = useState(false);
  const [f, setF] = useState({ points: "", note: "" });
  const act = useAct([
    [`${EP}/history/${customer.id}`],
    [`${EP}/balance/${customer.id}`],
  ]);
  const columns: TableColumn<any>[] = [
    {
      field: "createdDate",
      header: "Lúc",
      width: 150,
      body: (r) => dmyhm(r.createdDate),
    },
    {
      field: "entryType",
      header: "Loại",
      width: 140,
      body: (r) => <CrmTag items={LOYALTY_TYPE} code={r.entryType} />,
    },
    {
      field: "points",
      header: "Điểm",
      width: 90,
      body: (r) => (
        <b className={r.points < 0 ? "text-red-600" : "text-green-700"}>
          {r.points > 0 ? "+" : ""}
          {r.points}
        </b>
      ),
    },
    {
      field: "remainingPoints",
      header: "Còn dùng được",
      width: 120,
      body: (r) => (r.entryType === "earn" ? r.remainingPoints : ""),
    },
    {
      field: "expiresAt",
      header: "Hết hạn",
      width: 110,
      body: (r) => dmy(r.expiresAt),
    },
    { field: "note", header: "Ghi chú", width: 300 },
  ];
  return (
    <>
      <div className="mb-2 flex items-center gap-3">
        <b>{customer.name}</b> <LoyaltyBadge customerId={customer.id} />
        <Button size="sm" variant="outline" onClick={() => setAdj(true)}>
          Điều chỉnh điểm
        </Button>
      </div>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
      />
      {adj && (
        <FormDialog
          open
          onOpenChange={setAdj}
          title="Điều chỉnh điểm"
          description="Số âm để trừ. Mọi điều chỉnh ghi nhật ký kèm lý do."
          disabled={!f.points || !f.note}
          onSubmit={() =>
            act.mutate({
              method: "post",
              url: `${EP}/adjust`,
              body: {
                customerId: customer.id,
                points: Number(f.points),
                note: f.note,
              },
            })
          }
        >
          <Field label="Số điểm" required>
            <Input
              type="number"
              value={f.points}
              onChange={(e) => setF({ ...f, points: e.target.value })}
            />
          </Field>
          <Field label="Lý do" required>
            <Input
              value={f.note}
              onChange={(e) => setF({ ...f, note: e.target.value })}
            />
          </Field>
        </FormDialog>
      )}
    </>
  );
}

export default function LoyaltyPage() {
  const { data } = useGet<any>(`${EP}/programs`);
  const programs: any[] = data?.data ?? [];
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    code: "",
    name: "",
    amountPerPoint: "100000",
    pointValue: "1000",
    expiryMonths: "12",
    effectiveFrom: today(),
  });
  const act = useAct([[`${EP}/programs`]]);
  return (
    <BaseView>
      <div className="mb-4 rounded-md border p-3 text-sm">
        <div className="mb-2 flex items-center justify-between">
          <b>Chương trình tích điểm</b>
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Chương trình mới
          </Button>
        </div>
        {programs.map((p) => (
          <div key={p.id} className="border-b py-1 last:border-0">
            <b>{p.name}</b> ({p.code}) · {money(p.amountPerPoint)} tiền hàng
            trước thuế = 1 điểm · 1 điểm = {money(p.pointValue)} · hết hạn sau{" "}
            {p.expiryMonths} tháng · áp dụng từ {dmy(p.effectiveFrom)}
            {p.effectiveTo ? ` đến ${dmy(p.effectiveTo)}` : ""}
          </div>
        ))}
        <div className="mt-2 text-xs text-muted-foreground">
          Điểm cộng khi đơn đã giao và thu đủ; trả hàng trừ lại điểm; khi đổi
          điểm dùng điểm gần hết hạn trước.
        </div>
      </div>
      <Field label="Tra điểm của khách">
        <div className="max-w-xl">
          <SubjectPicker type="customer" value={who} onChange={setWho} />
        </div>
      </Field>
      <div className="mt-3">{who && <History customer={who} />}</div>
      {open && (
        <FormDialog
          open
          onOpenChange={setOpen}
          title="Chương trình tích điểm mới"
          description="Chương trình mới thay chương trình đang chạy từ ngày áp dụng."
          disabled={!f.code || !f.name}
          onSubmit={() =>
            act.mutate({
              method: "post",
              url: `${EP}/programs`,
              body: {
                ...f,
                amountPerPoint: Number(f.amountPerPoint),
                pointValue: Number(f.pointValue),
                expiryMonths: Number(f.expiryMonths),
              },
            })
          }
        >
          <div className="grid grid-cols-2 gap-3">
            <Field label="Mã" required>
              <Input
                value={f.code}
                onChange={(e) => setF({ ...f, code: e.target.value })}
              />
            </Field>
            <Field label="Tên" required>
              <Input
                value={f.name}
                onChange={(e) => setF({ ...f, name: e.target.value })}
              />
            </Field>
            <Field label="Số tiền cho 1 điểm">
              <Input
                type="number"
                value={f.amountPerPoint}
                onChange={(e) => setF({ ...f, amountPerPoint: e.target.value })}
              />
            </Field>
            <Field label="Giá trị 1 điểm">
              <Input
                type="number"
                value={f.pointValue}
                onChange={(e) => setF({ ...f, pointValue: e.target.value })}
              />
            </Field>
            <Field label="Hết hạn sau (tháng)">
              <Input
                type="number"
                value={f.expiryMonths}
                onChange={(e) => setF({ ...f, expiryMonths: e.target.value })}
              />
            </Field>
            <Field label="Áp dụng từ">
              <Input
                type="date"
                value={f.effectiveFrom}
                onChange={(e) => setF({ ...f, effectiveFrom: e.target.value })}
              />
            </Field>
          </div>
        </FormDialog>
      )}
    </BaseView>
  );
}
