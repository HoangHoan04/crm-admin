import { ROUTES } from "@/common/constants";
import {
  API,
  dmy,
  Field,
  FormDialog,
  LineItemsEditor,
  money,
  NativeSelect,
  PagedTable,
  RemoteSelect,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DocLineInput } from "@/dto";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { useProductOptions } from "@/hooks/sales";
import { Eye, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const EP = `${API}/recurring-orders`;
const LIST = `${EP}/pagination`;
const ORDER = ROUTES.MAIN.SALES.children.SALES_ORDER.children.DETAIL.path;
const STATUS: Record<string, string> = {
  active: "Đang chạy",
  paused: "Tạm dừng",
  ended: "Đã hết hạn",
};
const RUN: Record<string, string> = {
  created: "Đã lập đơn",
  failed: "Chưa lập được",
  skipped: "Bỏ qua",
};
const every = (r: any) =>
  `${r.intervalCount > 1 ? `${r.intervalCount} ` : "Mỗi "}${r.intervalUnit === "week" ? "tuần" : "tháng"}${r.intervalCount > 1 ? " một lần" : ""}`;

type Pick = { id: string; name: string } | null;

function RecurringForm({ row, onClose }: { row: any; onClose: () => void }) {
  const [who, setWho] = useState<Pick>(row.customer ?? null);
  const { data: products } = useProductOptions();
  const [f, setF] = useState({
    name: row.name ?? "",
    intervalUnit: row.intervalUnit ?? "month",
    intervalCount: String(row.intervalCount ?? 1),
    startDate: row.startDate ?? today(),
    endDate: row.endDate ?? "",
    leadDays: String(row.leadDays ?? 2),
    autoConfirm: Boolean(row.autoConfirm),
    orderDiscountPercent: Number(row.orderDiscountPercent)
      ? String(Number(row.orderDiscountPercent))
      : "",
    paymentTermId: row.paymentTermId ?? "",
    shipToAddress: row.shipToAddress ?? "",
    note: row.note ?? "",
  });
  const set = (v: Partial<typeof f>) => setF({ ...f, ...v });
  const [lines, setLines] = useState<DocLineInput[]>(
    row.lines?.map((l: any) => ({
      productId: l.productId,
      qty: l.qty,
      listPrice: l.listPrice,
      lineDiscountPercent: l.lineDiscountPercent,
    })) ?? [{ productId: "", qty: 1 }],
  );
  const act = useAct([[LIST], [`${EP}/${row.id}`]]);
  const used = lines.filter((l) => l.productId && l.qty > 0);
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={row.id ? `Sửa đơn định kỳ ${row.code}` : "Đơn định kỳ mới"}
      disabled={!f.name.trim() || !who || !used.length || !f.startDate}
      onSubmit={() =>
        act.mutate({
          method: row.id ? "put" : "post",
          url: row.id ? `${EP}/${row.id}` : EP,
          body: {
            ...f,
            customerId: who!.id,
            intervalCount: Number(f.intervalCount) || 1,
            leadDays: Number(f.leadDays) || 0,
            endDate: f.endDate || null,
            orderDiscountPercent: Number(f.orderDiscountPercent) || 0,
            paymentTermId: f.paymentTermId || null,
            lines: used.map((l) => ({
              productId: l.productId,
              qty: l.qty,
              listPrice: l.listPrice,
              lineDiscountPercent: l.lineDiscountPercent,
            })),
          },
        })
      }
    >
      <Field label="Khách hàng" required>
        {row.id ? (
          <span className="text-sm">{who?.name}</span>
        ) : (
          <SubjectPicker type="customer" value={who} onChange={setWho} />
        )}
      </Field>
      <Field label="Tên" required>
        <Input
          maxLength={255}
          placeholder="Lõi lọc hằng tháng"
          value={f.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </Field>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Lặp lại mỗi">
          <div className="flex gap-2">
            <Input
              type="number"
              min={1}
              max={24}
              className="w-20"
              aria-label="Số tuần hoặc tháng"
              value={f.intervalCount}
              onChange={(e) => set({ intervalCount: e.target.value })}
            />
            <NativeSelect
              className="flex-1"
              value={f.intervalUnit}
              options={[
                { value: "month", label: "tháng" },
                { value: "week", label: "tuần" },
              ]}
              onChange={(v) => set({ intervalUnit: v || "month" })}
            />
          </div>
        </Field>
        <Field label="Ngày giao đầu tiên" required>
          <Input
            type="date"
            value={f.startDate}
            onChange={(e) => set({ startDate: e.target.value })}
          />
        </Field>
        <Field label="Kết thúc" hint="Để trống là chạy tới khi dừng">
          <Input
            type="date"
            value={f.endDate}
            onChange={(e) => set({ endDate: e.target.value })}
          />
        </Field>
        <Field label="Lập đơn trước ngày giao (ngày)">
          <Input
            type="number"
            min={0}
            max={30}
            value={f.leadDays}
            onChange={(e) => set({ leadDays: e.target.value })}
          />
        </Field>
        <Field label="Điều khoản thanh toán">
          <RemoteSelect
            url={`${API}/payment-terms/select-box`}
            value={f.paymentTermId}
            placeholder="Không chọn"
            onChange={(paymentTermId) => set({ paymentTermId })}
          />
        </Field>
        <Field label="Chiết khấu toàn đơn (%)">
          <Input
            type="number"
            min={0}
            max={100}
            value={f.orderDiscountPercent}
            onChange={(e) => set({ orderDiscountPercent: e.target.value })}
          />
        </Field>
      </div>
      <LineItemsEditor lines={lines} onChange={setLines} products={products} />
      <p className="text-xs text-muted-foreground">
        Để trống đơn giá thì mỗi kỳ lấy giá theo bảng giá lúc đó.
      </p>
      <Field label="Địa chỉ giao" hint="Để trống thì lấy địa chỉ của khách">
        <Input
          maxLength={500}
          value={f.shipToAddress}
          onChange={(e) => set({ shipToAddress: e.target.value })}
        />
      </Field>
      <Field label="Ghi chú trên đơn">
        <Input
          maxLength={2000}
          value={f.note}
          onChange={(e) => set({ note: e.target.value })}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.autoConfirm}
          onChange={(e) => set({ autoConfirm: e.target.checked })}
        />
        Xác nhận đơn luôn. Khách vượt hạn mức nợ thì đơn vẫn bị giữ lại.
      </label>
    </FormDialog>
  );
}

function Detail({
  id,
  onClose,
  onEdit,
}: {
  id: string;
  onClose: () => void;
  onEdit: (r: any) => void;
}) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const r = data?.data;
  const act = useAct([[LIST], [`${EP}/${id}`]]);
  if (!r) return null;
  const go = (method: "put" | "post", path: string) =>
    void act
      .mutate({ method, url: `${EP}/${id}/${path}` })
      .catch(() => undefined);
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={`${r.code}: ${r.name}`}
      description={`${r.customer?.name}. ${every(r)}, ${STATUS[r.status].toLowerCase()}.`}
    >
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => onEdit(r)}>
          <Pencil className="size-3.5" /> Sửa
        </Button>
        {r.status === "active" && (
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={act.isLoading}
              onClick={() => {
                if (confirm(`Lập đơn cho kỳ ${dmy(r.nextDate)} ngay bây giờ?`))
                  go("post", "run-now");
              }}
            >
              Lập đơn kỳ {dmy(r.nextDate)}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={act.isLoading}
              onClick={() => {
                if (confirm(`Bỏ qua kỳ ${dmy(r.nextDate)}?`))
                  go("put", "skip-next");
              }}
            >
              Bỏ qua kỳ {dmy(r.nextDate)}
            </Button>
          </>
        )}
      </div>
      <table className="w-full text-sm">
        <tbody>
          {r.lines.map((l: any, i: number) => (
            <tr key={i} className="border-b">
              <td className="py-1">{l.product?.name ?? "Hàng đã xóa"}</td>
              <td className="text-right">{l.qty}</td>
              <td className="text-right">
                {l.listPrice != null ? money(l.listPrice) : "Theo bảng giá"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {r.upcoming.length > 0 && (
        <p className="text-sm">Các kỳ tới: {r.upcoming.map(dmy).join(", ")}</p>
      )}
      <b className="text-sm">Các kỳ đã qua</b>
      {r.runs.length ? (
        <table className="w-full text-sm">
          <tbody>
            {r.runs.map((x: any) => (
              <tr key={x.dueDate} className="border-b align-top">
                <td className="py-1">{dmy(x.dueDate)}</td>
                <td>
                  {RUN[x.status]}
                  {x.note && (
                    <div className="text-xs text-muted-foreground">
                      {x.note}
                    </div>
                  )}
                </td>
                <td>
                  {x.salesOrderId && (
                    <Link
                      className="text-primary hover:underline"
                      to={ORDER.replace(":id", x.salesOrderId)}
                    >
                      {x.orderCode}
                    </Link>
                  )}
                </td>
                <td className="text-right">
                  {x.grandTotal != null && money(x.grandTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-muted-foreground">Chưa có kỳ nào.</p>
      )}
    </FormDialog>
  );
}

/** Đơn định kỳ (K-15). */
export default function RecurringPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [where, setWhere] = useState<any>({});
  const q = usePaged<any>(LIST, { ...page, where });
  const act = useAct([[LIST]]);
  const [form, setForm] = useState<any>(null);
  const [view, setView] = useState<string | null>(null);
  const filter = (v: object) => {
    setPage({ ...page, skip: 0 });
    setWhere({ ...where, ...v });
  };
  const run = (method: "put" | "delete", url: string) =>
    void act.mutate({ method, url }).catch(() => undefined);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Tên", width: 220 },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name,
    },
    { field: "intervalUnit", header: "Lặp lại", width: 140, body: every },
    {
      field: "nextDate",
      header: "Giao kỳ tới",
      width: 120,
      body: (r) => (r.status === "active" && r.nextDate ? dmy(r.nextDate) : ""),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => STATUS[r.status],
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 160,
      body: (r) => r.ownerEmployee?.fullName,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có đơn định kỳ nào"
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setForm({})}>
              <Plus className="size-4" /> Đơn định kỳ mới
            </Button>
            <Input
              className="w-56"
              aria-label="Tìm đơn định kỳ"
              placeholder="Tìm mã, tên, khách"
              onChange={(e) =>
                filter({ keyword: e.target.value.trim() || undefined })
              }
            />
            <NativeSelect
              value={where.status}
              placeholder="Mọi trạng thái"
              options={Object.entries(STATUS).map(([value, label]) => ({
                value,
                label,
              }))}
              onChange={(v) => filter({ status: v || undefined })}
            />
          </div>
        }
        actions={[
          {
            key: "view",
            icon: <Eye className="size-3.5" />,
            tooltip: "Chi tiết",
            onClick: (r) => setView(r.id),
          },
          {
            key: "pause",
            icon: <Pause className="size-3.5" />,
            tooltip: "Tạm dừng",
            visible: (r) => r.status === "active",
            onClick: (r) => run("put", `${EP}/${r.id}/pause`),
          },
          {
            key: "resume",
            icon: <Play className="size-3.5" />,
            tooltip: "Chạy tiếp",
            visible: (r) => r.status === "paused",
            onClick: (r) => run("put", `${EP}/${r.id}/resume`),
          },
          {
            key: "delete",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa",
            onClick: (r) => {
              if (confirm(`Xóa đơn định kỳ ${r.code}? Đơn đã lập vẫn giữ.`))
                run("delete", `${EP}/${r.id}`);
            },
          },
        ]}
      />
      {view && !form && (
        <Detail id={view} onClose={() => setView(null)} onEdit={setForm} />
      )}
      {form && <RecurringForm row={form} onClose={() => setForm(null)} />}
    </BaseView>
  );
}
