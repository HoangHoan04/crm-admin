import { monthStart, NativeSelect, today } from "@/components/crm";
import { Input } from "@/components/ui/input";
import { useGet } from "@/hooks/_api";
import { useState } from "react";
import { PORTAL } from "./_tabs";

const n = (v: any) => Number(v ?? 0).toLocaleString("vi-VN");

/** Nhập, bán, tồn của mình hoặc của nhà phân phối cấp dưới. */
export default function StockTab({
  branches,
  selfId,
}: {
  branches: any[];
  selfId?: string;
}) {
  const [r, setR] = useState({ from: monthStart(), to: today() });
  const [who, setWho] = useState("");
  const { data } = useGet<any>(
    `${PORTAL}/stock-report?from=${r.from}&to=${r.to}${who ? `&distributorId=${who}` : ""}`,
  );
  const rows: any[] = data?.data?.rows ?? data?.rows ?? [];
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {branches.length > 0 && (
          <NativeSelect
            value={who}
            onChange={setWho}
            placeholder="Của tôi"
            options={branches
              .filter((b) => b.id !== selfId)
              .map((b) => ({ value: b.id, label: b.name }))}
          />
        )}
        <Input
          type="date"
          aria-label="Từ ngày"
          className="h-8 w-40"
          value={r.from}
          onChange={(e) => setR({ ...r, from: e.target.value })}
        />
        <Input
          type="date"
          aria-label="Đến ngày"
          className="h-8 w-40"
          value={r.to}
          onChange={(e) => setR({ ...r, to: e.target.value })}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-right text-xs text-muted-foreground">
            <tr>
              <th className="py-1 text-left">Hàng</th>
              <th>Đầu kỳ</th>
              <th>Nhập</th>
              <th>Bán ra</th>
              <th>Điểm bán trả</th>
              <th>Cuối kỳ</th>
              <th>Đủ bán (ngày)</th>
            </tr>
          </thead>
          <tbody className="text-right">
            {rows.map((x) => (
              <tr key={x.productId} className="border-t">
                <td className="py-1.5 text-left">{x.product}</td>
                <td>{n(x.opening)}</td>
                <td>{n(x.sellIn)}</td>
                <td>{n(x.sellOut)}</td>
                <td>{n(x.outletReturn)}</td>
                <td className="font-semibold">{n(x.closing)}</td>
                <td>{x.daysOfStock == null ? "—" : n(x.daysOfStock)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Chưa có hàng trong khoảng này
          </p>
        )}
      </div>
    </div>
  );
}
