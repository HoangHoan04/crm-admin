import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DocLineInput, ProductOption, QuotationPreview } from "@/dto";
import { AlertTriangle, Plus, Trash2 } from "lucide-react";
import { money, percent } from "./money";

const num = (v: string) => (v === "" ? undefined : Number(v));

/**
 * Bảng nhập dòng hàng cho báo giá và đơn hàng.
 * Giá để trống thì API lấy theo bảng giá (QT-28); số tiền, thuế, mức duyệt lấy từ /quotations/preview.
 */
export function LineItemsEditor({
  lines,
  onChange,
  products,
  preview,
  previewError,
  readOnly,
  showOverDelivery,
}: {
  lines: DocLineInput[];
  onChange: (lines: DocLineInput[]) => void;
  products: ProductOption[];
  preview?: QuotationPreview;
  previewError?: string | null;
  readOnly?: boolean;
  showOverDelivery?: boolean;
}) {
  const set = (i: number, patch: Partial<DocLineInput>) =>
    onChange(lines.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const cell = "px-2 py-1.5";

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-muted text-left text-xs text-muted-foreground">
            <tr>
              <th className={cell}>#</th>
              <th className={`${cell} w-[28%]`}>Hàng hóa</th>
              <th className={`${cell} w-24 text-right`}>Số lượng</th>
              <th className={`${cell} w-36 text-right`}>Đơn giá</th>
              <th className={`${cell} w-24 text-right`}>CK dòng %</th>
              {showOverDelivery && (
                <th className={`${cell} w-24 text-right`}>Giao dư %</th>
              )}
              <th className={`${cell} w-20 text-right`}>Thuế</th>
              <th className={`${cell} w-36 text-right`}>Thành tiền</th>
              {!readOnly && <th className={cell} />}
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => {
              const pv = preview?.lines?.[i];
              const product = products.find((p) => p.value === l.productId);
              return (
                <tr key={i} className="border-t align-top">
                  <td className={`${cell} pt-3 text-muted-foreground`}>
                    {i + 1}
                  </td>
                  <td className={cell}>
                    <select
                      className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm disabled:opacity-70"
                      value={l.productId}
                      disabled={readOnly}
                      onChange={(e) =>
                        set(i, {
                          productId: e.target.value,
                          listPrice: undefined,
                        })
                      }
                    >
                      <option value="">— Chọn hàng —</option>
                      {products.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    {product && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        ĐVT: {product.uomCode}
                        {product.available != null && !product.isService && (
                          <span
                            className={
                              Number(l.qty) > product.available
                                ? "text-amber-700"
                                : undefined
                            }
                          >
                            {" "}
                            · Tồn bán được{" "}
                            {product.available.toLocaleString("vi-VN")}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className={cell}>
                    <Input
                      type="number"
                      min={0}
                      className="text-right"
                      disabled={readOnly}
                      value={l.qty ?? ""}
                      onChange={(e) => set(i, { qty: Number(e.target.value) })}
                    />
                  </td>
                  <td className={cell}>
                    <Input
                      type="number"
                      min={0}
                      className="text-right"
                      disabled={readOnly}
                      placeholder={pv ? String(pv.listPrice) : "Theo bảng giá"}
                      value={l.listPrice ?? ""}
                      onChange={(e) =>
                        set(i, { listPrice: num(e.target.value) })
                      }
                    />
                    {pv?.floorPrice != null && (
                      <div className="mt-1 text-xs text-muted-foreground">
                        Sàn {money(pv.floorPrice)}
                      </div>
                    )}
                  </td>
                  <td className={cell}>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      className="text-right"
                      disabled={readOnly}
                      value={l.lineDiscountPercent ?? ""}
                      onChange={(e) =>
                        set(i, { lineDiscountPercent: num(e.target.value) })
                      }
                    />
                  </td>
                  {showOverDelivery && (
                    <td className={cell}>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        className="text-right"
                        disabled={readOnly}
                        value={l.overDeliveryPercent ?? ""}
                        onChange={(e) =>
                          set(i, { overDeliveryPercent: num(e.target.value) })
                        }
                      />
                    </td>
                  )}
                  <td className={`${cell} pt-3 text-right`}>
                    {pv ? percent(pv.taxRate) : "—"}
                  </td>
                  <td className={`${cell} pt-3 text-right font-medium`}>
                    {pv ? money(pv.netAmount) : "—"}
                    {pv?.belowFloor && (
                      <div className="mt-1 flex items-center justify-end gap-1 text-xs text-red-600">
                        <AlertTriangle className="size-3" /> Dưới giá sàn
                      </div>
                    )}
                  </td>
                  {!readOnly && (
                    <td className={`${cell} pt-2`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onChange(lines.filter((_, idx) => idx !== i))
                        }
                        disabled={lines.length <= 1}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!readOnly && (
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onChange([...lines, { productId: "", qty: 1 }])}
          >
            <Plus className="size-3.5" /> Thêm dòng
          </Button>
        </div>
      )}
      {previewError && (
        <p className="text-sm text-destructive">{previewError}</p>
      )}
    </div>
  );
}

const LEVEL_NAMES = [
  "Nhân viên tự quyết",
  "Trưởng nhóm",
  "Giám đốc kinh doanh",
  "Giám đốc",
];

/** Khối tổng tiền + mức duyệt cần có. */
export function TotalsBox({
  totals,
  approverName,
}: {
  totals?: Partial<QuotationPreview> & { grandTotal?: number | string };
  approverName?: string | null;
}) {
  if (!totals) return null;
  const rows: [string, React.ReactNode, string?][] = [
    ["Tổng tiền hàng", money(totals.grossAmount)],
    ["Chiết khấu dòng", `−${money(totals.lineDiscountAmount)}`],
    ...(Number(totals.promotionAmount)
      ? ([["Khuyến mại", `−${money(totals.promotionAmount)}`]] as [
          string,
          React.ReactNode,
        ][])
      : []),
    ["Chiết khấu đơn", `−${money(totals.orderDiscountAmount)}`],
    ...(Number(totals.redeemAmount)
      ? ([["Đổi điểm", `−${money(totals.redeemAmount)}`]] as [
          string,
          React.ReactNode,
        ][])
      : []),
    ["Trước thuế", money(totals.netAmount)],
    ["Thuế GTGT", money(totals.taxAmount)],
    ["Tổng thanh toán", money(totals.grandTotal), "text-base font-bold"],
  ];
  const level = totals.requiredApprovalLevel;
  return (
    <div className="ml-auto w-full max-w-sm rounded-lg border p-4 text-sm">
      {rows.map(([k, v, cls]) => (
        <div key={k} className={`flex justify-between py-1 ${cls ?? ""}`}>
          <span className="text-muted-foreground">{k}</span>
          <span>{v}</span>
        </div>
      ))}
      {totals.totalDiscountPercent !== undefined && (
        <div className="mt-2 border-t pt-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tổng chiết khấu</span>
            <span className="font-semibold">
              {percent(totals.totalDiscountPercent)}
            </span>
          </div>
          {level !== undefined && (
            <div
              className={`mt-1 flex justify-between ${Number(level) > 0 ? "text-amber-600" : "text-emerald-600"}`}
            >
              <span>Người duyệt</span>
              <span className="font-semibold">
                {approverName ?? LEVEL_NAMES[Number(level)] ?? `Mức ${level}`}
              </span>
            </div>
          )}
          {totals.belowFloor && (
            <div className="mt-1 text-xs text-red-600">
              Có dòng bán dưới giá sàn — cần Giám đốc duyệt
            </div>
          )}
        </div>
      )}
    </div>
  );
}
