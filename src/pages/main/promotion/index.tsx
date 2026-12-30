import {
  API,
  dmy,
  dmyhm,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
  percent,
  RemoteSelect,
  StatTiles,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Copy, Eye, Pencil, Play, Plus, Square, Ticket } from "lucide-react";
import { useState } from "react";

const EP = `${API}/promotions`;
const LIST = `${EP}/pagination`;
const TYPES: Record<string, string> = {
  order: "Giảm hóa đơn",
  product: "Giảm theo hàng",
  buy_get: "Mua X tặng Y",
};
const CHANNELS: Record<string, string> = {
  direct: "Đơn hàng",
  pos: "Tại quầy",
  portal: "Cổng nhà phân phối",
};
const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const blank = {
  code: "",
  name: "",
  description: "",
  promoType: "order",
  validFrom: today(),
  validTo: "",
  timeFrom: "",
  timeTo: "",
  weekdays: [] as number[],
  channels: ["direct", "pos"],
  customerGroupId: "",
  minTierId: "",
  minAmount: "",
  productIds: [] as string[],
  mode: "percent",
  discountPercent: "",
  discountAmount: "",
  maxDiscount: "",
  buyQty: "",
  getQty: "",
  getProductId: "",
  requiresCode: false,
  stackable: false,
  priority: "100",
  usageLimit: "",
  perCustomerLimit: "",
};
type Form = typeof blank;
const str = (v: any) => (v === null || v === undefined ? "" : String(v));
const plain = (v: any) => (Number(v) ? String(Number(v)) : "");

function toForm(p: any): Form {
  return {
    ...blank,
    ...Object.fromEntries(
      Object.keys(blank)
        .filter((k) => k in p)
        .map((k) => [
          k,
          Array.isArray(p[k]) || typeof p[k] === "boolean" ? p[k] : str(p[k]),
        ]),
    ),
    mode: Number(p.discountAmount) ? "amount" : "percent",
    minAmount: plain(p.minAmount),
    discountPercent: plain(p.discountPercent),
    discountAmount: plain(p.discountAmount),
    maxDiscount: plain(p.maxDiscount),
    buyQty: plain(p.buyQty),
    getQty: plain(p.getQty),
  } as Form;
}

function toBody(f: Form) {
  const n = (v: string) => (v === "" ? null : Number(v));
  const gift = f.promoType === "buy_get";
  return {
    code: f.code.trim(),
    name: f.name.trim(),
    description: f.description,
    promoType: f.promoType,
    validFrom: f.validFrom,
    validTo: f.validTo || null,
    timeFrom: f.timeFrom || null,
    timeTo: f.timeTo || null,
    weekdays: f.weekdays,
    channels: f.channels,
    customerGroupId: f.customerGroupId || null,
    minTierId: f.minTierId || null,
    minAmount: Number(f.minAmount || 0),
    productIds: f.productIds,
    discountPercent:
      gift || f.mode === "percent" ? Number(f.discountPercent || 0) : 0,
    discountAmount:
      !gift && f.mode === "amount" ? Number(f.discountAmount || 0) : 0,
    maxDiscount: n(f.maxDiscount),
    buyQty: gift ? n(f.buyQty) : null,
    getQty: gift ? n(f.getQty) : null,
    getProductId: gift ? f.getProductId || null : null,
    requiresCode: f.requiresCode,
    stackable: f.stackable,
    priority: Number(f.priority || 100),
    usageLimit: n(f.usageLimit),
    perCustomerLimit: n(f.perCustomerLimit),
  };
}

/** Tóm tắt mức giảm bằng một câu. */
export function describePromotion(p: any): string {
  if (p.promoType === "buy_get") {
    const off =
      Number(p.discountPercent) && Number(p.discountPercent) < 100
        ? `giảm ${percent(p.discountPercent)} cho`
        : "tặng";
    return `Mua ${Number(p.buyQty)} ${off} ${Number(p.getQty)}`;
  }
  const v = Number(p.discountPercent)
    ? percent(p.discountPercent)
    : `${money(p.discountAmount)}${p.promoType === "product" ? " mỗi đơn vị" : ""}`;
  return `Giảm ${v}${Number(p.maxDiscount) ? `, tối đa ${money(p.maxDiscount)}` : ""}`;
}

function ProductPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const { data } = useGet<any[]>(`${API}/products/select-box`);
  const [kw, setKw] = useState("");
  const all = data ?? [];
  const nameOf = (id: string) => all.find((x) => x.value === id)?.label ?? id;
  const found = kw
    ? all
        .filter(
          (x) =>
            !value.includes(x.value) &&
            x.label.toLowerCase().includes(kw.toLowerCase()),
        )
        .slice(0, 8)
    : [];
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-1">
        {value.map((id) => (
          <button
            key={id}
            type="button"
            title="Bấm để bỏ"
            className="rounded-md border bg-muted px-2 py-0.5 text-xs"
            onClick={() => onChange(value.filter((x) => x !== id))}
          >
            {nameOf(id)} ✕
          </button>
        ))}
      </div>
      <Input
        placeholder={
          value.length ? "Thêm hàng" : "Để trống là mọi hàng, hoặc gõ để tìm"
        }
        value={kw}
        onChange={(e) => setKw(e.target.value)}
      />
      {found.length > 0 && (
        <div className="rounded-md border">
          {found.map((x) => (
            <button
              key={x.value}
              type="button"
              className="block w-full px-3 py-1.5 text-left text-sm hover:bg-muted"
              onClick={() => {
                onChange([...value, x.value]);
                setKw("");
              }}
            >
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

function PromotionForm({
  id,
  init,
  onClose,
}: {
  id?: string;
  init: Form;
  onClose: () => void;
}) {
  const [f, setF] = useState(init);
  const set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  const act = useAct([[LIST], ...(id ? [[`${EP}/${id}`]] : [])]);
  const gift = f.promoType === "buy_get";
  const txt = (k: keyof Form, type = "text") => (
    <Input
      type={type}
      min={type === "number" ? 0 : undefined}
      value={f[k] as string}
      onChange={(e) => set({ [k]: e.target.value } as Partial<Form>)}
    />
  );
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={id ? "Sửa chương trình" : "Chương trình khuyến mại mới"}
      description="Mức giảm tính trên tiền hàng chưa thuế. Sửa chương trình không làm đổi đơn đã lập."
      disabled={!f.code || !f.name || !f.validFrom || !f.channels.length}
      onSubmit={() =>
        act.mutate({
          method: id ? "put" : "post",
          url: id ? `${EP}/${id}` : EP,
          body: toBody(f),
        })
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Mã chương trình" required>
          {txt("code")}
        </Field>
        <Field label="Tên" required>
          {txt("name")}
        </Field>
        <Field label="Kiểu" required>
          <NativeSelect
            value={f.promoType}
            onChange={(v) => v && set({ promoType: v })}
            options={Object.entries(TYPES).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        </Field>
        {gift ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Số lượng mua" required>
              {txt("buyQty", "number")}
            </Field>
            <Field label="Số lượng tặng" required>
              {txt("getQty", "number")}
            </Field>
          </div>
        ) : (
          <Field label="Mức giảm" required>
            <div className="flex gap-2">
              <NativeSelect
                className="w-36"
                value={f.mode}
                onChange={(v) => v && set({ mode: v })}
                options={[
                  { value: "percent", label: "Phần trăm" },
                  {
                    value: "amount",
                    label:
                      f.promoType === "product" ? "Tiền mỗi đơn vị" : "Số tiền",
                  },
                ]}
              />
              {txt(
                f.mode === "percent" ? "discountPercent" : "discountAmount",
                "number",
              )}
            </div>
          </Field>
        )}
      </div>
      <Field label={gift ? "Hàng phải mua" : "Hàng được giảm"}>
        <ProductPicker
          value={f.productIds}
          onChange={(productIds) => set({ productIds })}
        />
      </Field>
      {gift && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Hàng tặng"
            hint="Để trống là tặng chính hàng đã mua. Hàng tặng phải có trong giỏ thì mới được trừ tiền."
          >
            <RemoteSelect
              url={`${API}/products/select-box`}
              value={f.getProductId}
              onChange={(getProductId) => set({ getProductId })}
              placeholder="Chính hàng đã mua"
            />
          </Field>
          <Field
            label="Giảm bao nhiêu % cho hàng tặng"
            hint="Để trống là miễn phí"
          >
            {txt("discountPercent", "number")}
          </Field>
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Từ ngày" required>
          {txt("validFrom", "date")}
        </Field>
        <Field label="Đến hết ngày" hint="Để trống là không có ngày kết thúc">
          {txt("validTo", "date")}
        </Field>
        <Field label="Giờ vàng, từ giờ" hint="Để trống là cả ngày">
          {txt("timeFrom", "time")}
        </Field>
        <Field label="Đến giờ">{txt("timeTo", "time")}</Field>
      </div>
      <Field label="Thứ trong tuần" hint="Không chọn là mọi ngày">
        <div className="flex flex-wrap gap-1">
          {DAYS.map((d, i) => {
            const on = f.weekdays.includes(i + 1);
            return (
              <Button
                key={d}
                type="button"
                size="sm"
                variant={on ? "default" : "outline"}
                onClick={() =>
                  set({
                    weekdays: on
                      ? f.weekdays.filter((x) => x !== i + 1)
                      : [...f.weekdays, i + 1].sort(),
                  })
                }
              >
                {d}
              </Button>
            );
          })}
        </div>
      </Field>
      <Field label="Kênh áp dụng" required>
        <div className="flex flex-wrap gap-4">
          {Object.entries(CHANNELS).map(([k, label]) => (
            <Check
              key={k}
              label={label}
              checked={f.channels.includes(k)}
              onChange={(on) =>
                set({
                  channels: on
                    ? [...f.channels, k]
                    : f.channels.filter((x) => x !== k),
                })
              }
            />
          ))}
        </div>
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nhóm khách">
          <RemoteSelect
            url={`${API}/customer-groups/select-box`}
            value={f.customerGroupId}
            onChange={(customerGroupId) => set({ customerGroupId })}
            placeholder="Mọi khách"
          />
        </Field>
        <Field label="Từ hạng thành viên">
          <RemoteSelect
            url={`${API}/customer-tiers/select-box`}
            value={f.minTierId}
            onChange={(minTierId) => set({ minTierId })}
            placeholder="Mọi hạng"
          />
        </Field>
        <Field label="Tiền hàng tối thiểu (chưa thuế)">
          {txt("minAmount", "number")}
        </Field>
        <Field label="Giảm tối đa mỗi đơn">
          {txt("maxDiscount", "number")}
        </Field>
        <Field label="Thứ tự tính" hint="Số nhỏ tính trước">
          {txt("priority", "number")}
        </Field>
        <Field label="Tổng số lượt" hint="Để trống là không giới hạn">
          {txt("usageLimit", "number")}
        </Field>
        <Field label="Số lượt mỗi khách" hint="Khách lẻ tại quầy không áp được">
          {txt("perCustomerLimit", "number")}
        </Field>
      </div>
      <Check
        label="Chỉ áp khi khách đưa mã giảm giá"
        checked={f.requiresCode}
        onChange={(requiresCode) => set({ requiresCode })}
      />
      <Check
        label="Cho cộng với chương trình khác cũng cho cộng"
        checked={f.stackable}
        onChange={(stackable) => set({ stackable })}
      />
      <Field label="Ghi chú">{txt("description")}</Field>
    </FormDialog>
  );
}

function CodeDialog({
  promotion,
  onClose,
}: {
  promotion: any;
  onClose: () => void;
}) {
  const url = `${EP}/${promotion.id}/codes`;
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${url}/pagination`, page);
  const [f, setF] = useState({
    code: "",
    count: "",
    prefix: "",
    usageLimit: "",
    expiresOn: "",
  });
  const [made, setMade] = useState<string[]>([]);
  const act = useAct([[`${url}/pagination`]], (r) =>
    r?.data?.codes ? setMade(r.data.codes) : undefined,
  );
  const send = (body: any) =>
    act
      .mutate({
        method: "post",
        url,
        body: {
          ...body,
          usageLimit: Number(f.usageLimit) || undefined,
          expiresOn: f.expiresOn || undefined,
        },
      })
      .catch(() => undefined);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 160 },
    {
      field: "usedCount",
      header: "Đã dùng",
      width: 100,
      body: (r) => `${r.usedCount}/${r.usageLimit ?? "∞"}`,
    },
    {
      field: "expiresOn",
      header: "Hết hạn",
      width: 110,
      body: (r) => dmy(r.expiresOn),
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 110,
      body: (r) => (r.isActive ? "Đang mở" : "Đã khóa"),
    },
  ];
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={`Mã: ${promotion.name}`}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Số lượt mỗi mã"
          hint="Mã sinh hàng loạt mặc định một lượt"
        >
          <Input
            type="number"
            min={1}
            value={f.usageLimit}
            onChange={(e) => setF({ ...f, usageLimit: e.target.value })}
          />
        </Field>
        <Field label="Hết hạn">
          <Input
            type="date"
            value={f.expiresOn}
            onChange={(e) => setF({ ...f, expiresOn: e.target.value })}
          />
        </Field>
        <Field label="Đặt một mã dùng chung">
          <div className="flex gap-2">
            <Input
              placeholder="VD: TET2027"
              value={f.code}
              onChange={(e) => setF({ ...f, code: e.target.value })}
            />
            <Button
              variant="outline"
              disabled={!f.code.trim() || act.isLoading}
              onClick={() => void send({ code: f.code })}
            >
              Thêm
            </Button>
          </div>
        </Field>
        <Field label="Hoặc sinh nhiều mã ngẫu nhiên">
          <div className="flex gap-2">
            <Input
              placeholder="Tiền tố"
              value={f.prefix}
              onChange={(e) => setF({ ...f, prefix: e.target.value })}
            />
            <Input
              type="number"
              min={1}
              max={5000}
              placeholder="Số mã"
              value={f.count}
              onChange={(e) => setF({ ...f, count: e.target.value })}
            />
            <Button
              variant="outline"
              disabled={!Number(f.count) || act.isLoading}
              onClick={() =>
                void send({ count: Number(f.count), prefix: f.prefix })
              }
            >
              Sinh
            </Button>
          </div>
        </Field>
      </div>
      {made.length > 1 && (
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={() => void navigator.clipboard.writeText(made.join("\n"))}
        >
          <Copy className="size-3.5" /> Chép {made.length} mã vừa sinh
        </Button>
      )}
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "toggle",
            icon: <Square className="size-3.5" />,
            tooltip: "Khóa hoặc mở lại mã",
            onClick: (r) =>
              void act.mutate({
                method: "put",
                url: `${EP}/codes/${r.id}/${r.isActive ? "deactivate" : "activate"}`,
              }),
          },
        ]}
      />
    </FormDialog>
  );
}

function DetailDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const p = data?.data;
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={p?.name ?? "Đang tải…"}
      description={p && describePromotion(p)}
    >
      {p && (
        <>
          <StatTiles
            items={[
              { label: "Lượt dùng", value: p.stats.uses },
              { label: "Số khách", value: p.stats.customers },
              { label: "Đã giảm", value: money(p.stats.discount) },
              { label: "Doanh thu kèm theo", value: money(p.stats.revenue) },
            ]}
          />
          {p.products.length > 0 && (
            <p className="text-sm">
              Hàng áp dụng: {p.products.map((x: any) => x.name).join(", ")}
            </p>
          )}
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-1">Chứng từ</th>
                <th>Khách</th>
                <th>Mã</th>
                <th className="text-right">Giảm</th>
                <th className="text-right">Lúc</th>
              </tr>
            </thead>
            <tbody>
              {p.recent.map((r: any) => (
                <tr
                  key={r.id}
                  className={`border-t ${r.releasedAt ? "text-muted-foreground line-through" : ""}`}
                >
                  <td className="py-1">{r.docCode}</td>
                  <td>{r.customerName}</td>
                  <td>{r.couponCode ?? ""}</td>
                  <td className="text-right">{money(r.discountAmount)}</td>
                  <td className="text-right">{dmyhm(r.createdDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!p.recent.length && (
            <p className="text-sm text-muted-foreground">
              Chưa có chứng từ nào dùng chương trình này.
            </p>
          )}
        </>
      )}
    </FormDialog>
  );
}

/** Khuyến mại và mã giảm giá, dùng chung cho đơn hàng và quầy (K-04). */
export default function PromotionPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [where, setWhere] = useState<any>({});
  const q = usePaged<any>(LIST, { ...page, where });
  const act = useAct([[LIST]]);
  const [form, setForm] = useState<{ id?: string; init: Form } | null>(null);
  const [codes, setCodes] = useState<any>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Tên", width: 220 },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 120,
      body: (r) =>
        !r.isActive
          ? "Đã dừng"
          : r.validTo && r.validTo < today()
            ? "Đã hết hạn"
            : r.validFrom > today()
              ? "Sắp chạy"
              : "Đang chạy",
    },
    {
      field: "promoType",
      header: "Mức giảm",
      width: 230,
      body: (r) => describePromotion(r),
    },
    {
      field: "validFrom",
      header: "Thời gian",
      width: 210,
      body: (r) => (
        <>
          {dmy(r.validFrom)} – {r.validTo ? dmy(r.validTo) : "không hạn"}
          {r.timeFrom && (
            <div className="text-xs text-muted-foreground">
              {r.timeFrom} – {r.timeTo}
            </div>
          )}
        </>
      ),
    },
    {
      field: "channels",
      header: "Kênh",
      width: 160,
      body: (r) => r.channels.map((c: string) => CHANNELS[c]).join(", "),
    },
    {
      field: "usedCount",
      header: "Lượt",
      width: 90,
      body: (r) => `${r.usedCount}${r.usageLimit ? `/${r.usageLimit}` : ""}`,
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
        emptyText="Chưa có chương trình nào"
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setForm({ init: blank })}>
              <Plus className="size-4" /> Thêm chương trình
            </Button>
            <Input
              className="w-56"
              placeholder="Tìm mã hoặc tên"
              onChange={(e) => {
                setPage({ ...page, skip: 0 });
                setWhere({ ...where, keyword: e.target.value || undefined });
              }}
            />
            <NativeSelect
              value={where.running ? "1" : ""}
              placeholder="Mọi trạng thái"
              options={[{ value: "1", label: "Đang chạy" }]}
              onChange={(v) => {
                setPage({ ...page, skip: 0 });
                setWhere({ ...where, running: v ? true : undefined });
              }}
            />
          </div>
        }
        actions={[
          {
            key: "view",
            icon: <Eye className="size-3.5" />,
            tooltip: "Kết quả",
            onClick: (r) => setDetail(r.id),
          },
          {
            key: "codes",
            icon: <Ticket className="size-3.5" />,
            tooltip: "Mã giảm giá",
            visible: (r) => r.requiresCode,
            onClick: (r) => setCodes(r),
          },
          {
            key: "edit",
            icon: <Pencil className="size-3.5" />,
            tooltip: "Sửa",
            onClick: (r) => setForm({ id: r.id, init: toForm(r) }),
          },
          {
            key: "toggle",
            icon: <Play className="size-3.5" />,
            tooltip: "Dừng hoặc chạy lại",
            onClick: (r) =>
              void act.mutate({
                method: "put",
                url: `${EP}/${r.isActive ? "deactivate" : "activate"}/${r.id}`,
              }),
          },
        ]}
      />
      {form && <PromotionForm {...form} onClose={() => setForm(null)} />}
      {codes && <CodeDialog promotion={codes} onClose={() => setCodes(null)} />}
      {detail && <DetailDialog id={detail} onClose={() => setDetail(null)} />}
    </BaseView>
  );
}
