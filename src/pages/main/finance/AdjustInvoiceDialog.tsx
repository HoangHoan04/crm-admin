import { API, Field, FormDialog, money } from "@/components/crm";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { useState } from "react";

const EP = `${API}/invoices`;
const TYPES = [
  ["decrease", "Điều chỉnh giảm", "Ghi phần tiền giảm so với hóa đơn gốc."],
  ["increase", "Điều chỉnh tăng", "Ghi phần tiền thu thêm so với hóa đơn gốc."],
  [
    "info",
    "Điều chỉnh thông tin",
    "Sửa chữ, không đổi tiền. Ghi rõ nội dung sai và nội dung đúng.",
  ],
  [
    "replace",
    "Thay thế",
    "Lập lại toàn bộ hóa đơn cho đúng. Hóa đơn gốc hết hiệu lực khi hóa đơn mới có số, tiền đã thu tự chuyển sang.",
  ],
] as const;
type Type = (typeof TYPES)[number][0];
type Line = { on: boolean; qty: string; unitPrice: string; taxRate: string };

/** Lập đề nghị điều chỉnh hoặc thay thế cho hóa đơn đã có số (K-02). */
export function AdjustInvoiceDialog({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const i = data?.data;
  const act = useAct([[`${EP}/pagination`], [`${EP}/${id}`]]);
  const [type, setType] = useState<Type>("decrease");
  const [reason, setReason] = useState("");
  const [edits, setEdits] = useState<Record<string, Partial<Line>>>({});
  const replace = type === "replace";
  const line = (l: any): Line => ({
    on: replace,
    qty: String(Number(l.qty)),
    unitPrice: replace ? String(Number(l.unitPrice)) : "",
    taxRate: String(Number(l.taxRate)),
    ...edits[l.id],
  });
  const rows = (i?.lines ?? []).map((l: any) => ({ l, v: line(l) }));
  const used = rows.filter(
    ({ v }: { v: Line }) => v.on && Number(v.qty) > 0 && v.unitPrice !== "",
  );
  const net = used.reduce(
    (s: number, { v }: { v: Line }) => s + Number(v.qty) * Number(v.unitPrice),
    0,
  );
  const tax = used.reduce(
    (s: number, { v }: { v: Line }) =>
      s + (Number(v.qty) * Number(v.unitPrice) * Number(v.taxRate)) / 100,
    0,
  );
  const set = (lid: string, p: Partial<Line>) =>
    setEdits({ ...edits, [lid]: { ...edits[lid], ...p } });
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={
        i
          ? `Xử lý sai sót hóa đơn ${i.invoiceSymbol ?? ""} ${i.invoiceNo}`
          : "Xử lý sai sót hóa đơn"
      }
      description="Lưu xong sẽ có một đề nghị chờ ghi số trong danh sách. Công nợ chỉ đổi khi đề nghị đó được phát hành hoặc ghi số."
      submitText="Lập đề nghị"
      disabled={
        !i || !reason.trim() || (type !== "info" && (!used.length || net <= 0))
      }
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${EP}/${id}/adjust`,
          body: {
            type,
            reason: reason.trim(),
            lines:
              type === "info"
                ? undefined
                : used.map(({ l, v }: { l: any; v: Line }) => ({
                    productId: l.productId,
                    salesOrderLineId: l.salesOrderLineId ?? undefined,
                    description: l.description,
                    qty: Number(v.qty),
                    unitPrice: Number(v.unitPrice),
                    taxRate: Number(v.taxRate),
                  })),
          },
        })
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {TYPES.map(([k, label, hint]) => (
          <label
            key={k}
            className={`flex cursor-pointer gap-2 rounded-md border p-2 text-sm ${type === k ? "border-primary bg-primary/5" : ""}`}
          >
            <input
              type="radio"
              name="adjust-type"
              checked={type === k}
              onChange={() => {
                setType(k);
                setEdits({});
              }}
            />
            <span>
              <b>{label}</b>
              <br />
              <span className="text-muted-foreground">{hint}</span>
            </span>
          </label>
        ))}
      </div>
      <Field
        label="Nội dung ghi trên hóa đơn"
        required
        hint="Câu dẫn tới số và ngày của hóa đơn gốc được thêm tự động."
      >
        <Input
          maxLength={255}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={
            type === "info"
              ? "Địa chỉ đúng là…"
              : "Ví dụ: ghi sai đơn giá mặt hàng A"
          }
        />
      </Field>
      {type !== "info" && (
        <div className="rounded-md border text-sm">
          <div className="grid grid-cols-[24px_1fr_90px_130px_70px] gap-2 border-b bg-muted/50 px-3 py-1.5 font-medium">
            <span />
            <span>Hàng</span>
            <span>SL</span>
            <span>{replace ? "Đơn giá đúng" : "Chênh lệch đơn giá"}</span>
            <span>Thuế %</span>
          </div>
          {rows.map(({ l, v }: { l: any; v: Line }) => (
            <div
              key={l.id}
              className="grid grid-cols-[24px_1fr_90px_130px_70px] items-center gap-2 border-b px-3 py-1.5 last:border-0"
            >
              <input
                type="checkbox"
                aria-label={`Chọn ${l.description}`}
                checked={v.on}
                onChange={(e) => set(l.id, { on: e.target.checked })}
              />
              <span>
                {l.description}
                <span className="block text-xs text-muted-foreground">
                  Gốc: {Number(l.qty)} × {money(l.unitPrice)}
                </span>
              </span>
              {(["qty", "unitPrice", "taxRate"] as const).map((k) => (
                <Input
                  key={k}
                  type="number"
                  min={0}
                  className="h-8"
                  aria-label={`${k === "qty" ? "Số lượng" : k === "unitPrice" ? "Đơn giá" : "Thuế"} ${l.description}`}
                  value={v[k]}
                  disabled={!v.on}
                  onChange={(e) => set(l.id, { [k]: e.target.value })}
                />
              ))}
            </div>
          ))}
          <div className="px-3 py-2 text-right">
            Tiền hàng {money(net)} · Thuế {money(tax)} · Tổng{" "}
            <b>{money(net + tax)}</b>
          </div>
        </div>
      )}
    </FormDialog>
  );
}
