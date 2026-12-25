import { Field, money } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { useState } from "react";
import { PORTAL } from "./_tabs";

/** Đặt hàng công ty theo bảng giá riêng, có số đề xuất nhập (NV-14 bước 7). */
export default function CatalogTab() {
  const { data } = useGet<any>(`${PORTAL}/catalog`);
  const [days, setDays] = useState("30");
  const { data: rep } = useGet<any>(
    Number(days) > 0
      ? `${PORTAL}/replenishment?targetDays=${Number(days)}`
      : null,
  );
  const act = useAct([
    [`${PORTAL}/purchases/pagination`],
    [`${PORTAL}/replenishment?targetDays=${Number(days)}`],
    [`${PORTAL}/me`],
  ]);
  const [qty, setQty] = useState<Record<string, string>>({});
  const [f, setF] = useState({
    expectedDeliveryDate: "",
    shipToAddress: "",
    note: "",
  });
  const goods: any[] = data?.data ?? [];
  const sug = new Map<string, any>(
    (rep?.data?.rows ?? []).map((r: any) => [r.productId, r]),
  );
  const picked = goods.filter((g) => Number(qty[g.id]) > 0);
  const total = picked.reduce(
    (s, g) =>
      s +
      Number(qty[g.id]) * Number(g.price) * (1 + Number(g.taxRate ?? 0) / 100),
    0,
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        Đề xuất nhập đủ bán
        <Input
          type="number"
          aria-label="Số ngày đủ bán"
          className="h-8 w-20"
          value={days}
          onChange={(e) => setDays(e.target.value)}
        />
        ngày
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            setQty(
              Object.fromEntries(
                goods
                  .filter((g) => sug.get(g.id)?.suggested > 0)
                  .map((g) => [g.id, String(sug.get(g.id).suggested)]),
              ),
            )
          }
        >
          Lấy theo đề xuất
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-right text-xs text-muted-foreground">
            <tr>
              <th className="py-1 text-left">Hàng</th>
              <th>Giá chưa thuế</th>
              <th>Đang tồn</th>
              <th>Đang về</th>
              <th>Đề xuất</th>
              <th className="w-28">Đặt</th>
            </tr>
          </thead>
          <tbody className="text-right">
            {goods.map((g) => (
              <tr key={g.id} className="border-t">
                <td className="py-1.5 text-left">
                  {g.name}{" "}
                  <span className="text-xs text-muted-foreground">
                    {g.uomCode}
                  </span>
                </td>
                <td>{money(g.price)}</td>
                <td>{g.stock}</td>
                <td>{sug.get(g.id)?.inTransit ?? 0}</td>
                <td>{sug.get(g.id)?.suggested ?? 0}</td>
                <td>
                  <Input
                    type="number"
                    min={0}
                    aria-label={`Số đặt ${g.name}`}
                    className="h-8 text-right"
                    value={qty[g.id] ?? ""}
                    onChange={(e) => setQty({ ...qty, [g.id]: e.target.value })}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!goods.length && (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Chưa có bảng giá cho nhà phân phối này
          </p>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <Field label="Cần hàng ngày">
          <Input
            type="date"
            value={f.expectedDeliveryDate}
            onChange={(e) =>
              setF({ ...f, expectedDeliveryDate: e.target.value })
            }
          />
        </Field>
        <Field label="Giao tới" hint="Bỏ trống thì giao về địa chỉ đăng ký">
          <Input
            value={f.shipToAddress}
            onChange={(e) => setF({ ...f, shipToAddress: e.target.value })}
          />
        </Field>
        <Field label="Ghi chú">
          <Input
            value={f.note}
            onChange={(e) => setF({ ...f, note: e.target.value })}
          />
        </Field>
      </div>
      <Button
        className="self-start"
        disabled={!picked.length || act.isLoading}
        onClick={() =>
          act
            .mutate({
              method: "post",
              url: `${PORTAL}/purchases`,
              body: {
                expectedDeliveryDate: f.expectedDeliveryDate || undefined,
                shipToAddress: f.shipToAddress || undefined,
                note: f.note || undefined,
                lines: picked.map((g) => ({
                  productId: g.id,
                  qty: Number(qty[g.id]),
                })),
              },
            })
            .then(() => setQty({}))
            .catch(() => {})
        }
      >
        Gửi đơn đặt hàng {total ? money(total) : ""}
      </Button>
    </div>
  );
}
