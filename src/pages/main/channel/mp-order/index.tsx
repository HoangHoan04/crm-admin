import { MP_STATUS, PLATFORM } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  money,
  PagedTable,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.MP_ORDER;
type Quick = "" | "needsMapping" | "toShip" | "returning" | "unpaidOverdue";

export default function MpOrderPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("");
  const [kw, setKw] = useState("");
  const where: any = { keyword: kw || undefined };
  if (quick === "needsMapping") where.needsMapping = true;
  if (quick === "unpaidOverdue") where.unpaidOverdue = true;
  if (quick === "returning") where.status = "returning";
  if (quick === "toShip") where.status = "ready_to_ship";
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where,
  });
  const { data: sum } = useGet<any>(EP.SUMMARY);
  const [viewId, setViewId] = useState<string | null>(null);
  const { data: d } = useGet<any>(viewId ? EP.DETAIL(viewId) : null);
  const o = d?.data;
  const [cond, setCond] = useState("");
  const act = useAct([
    [EP.PAGINATION],
    [EP.SUMMARY],
    viewId ? [EP.DETAIL(viewId)] : [EP.SUMMARY],
  ]);
  const pick = (q: Quick) => {
    setQuick(quick === q ? "" : q);
    setPage({ ...page, skip: 0 });
  };
  const columns: TableColumn<any>[] = [
    { field: "platformOrderNo", header: "Mã đơn sàn", width: 150 },
    {
      field: "shop",
      header: "Gian hàng",
      width: 200,
      body: (r) => (
        <span className="flex items-center gap-1">
          <CrmTag items={PLATFORM} code={r.shop?.platform} /> {r.shop?.name}
        </span>
      ),
    },
    {
      field: "orderedAt",
      header: "Đặt lúc",
      width: 150,
      body: (r) => dmyhm(r.orderedAt),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 160,
      body: (r) => <CrmTag items={MP_STATUS} code={r.status} />,
    },
    {
      field: "needsMapping",
      header: "Ghép mã",
      width: 110,
      body: (r) =>
        r.needsMapping ? <b className="text-amber-600">Chờ ghép</b> : "—",
    },
    {
      field: "saleAmount",
      header: "Giá trị bán",
      width: 140,
      body: (r) => money(r.saleAmount),
    },
    {
      field: "settledNet",
      header: "Sàn đã trả",
      width: 140,
      body: (r) => (r.settledNet == null ? "—" : money(r.settledNet)),
    },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          {
            label: "Chờ ghép mã",
            value: sum?.needsMapping ?? "—",
            tone: sum?.needsMapping ? "text-amber-600" : "",
            active: quick === "needsMapping",
            onClick: () => pick("needsMapping"),
          },
          {
            label: "Cần giao",
            value: sum?.toShip ?? "—",
            active: quick === "toShip",
            onClick: () => pick("toShip"),
          },
          {
            label: "Đang hoàn",
            value: sum?.returning ?? "—",
            active: quick === "returning",
            onClick: () => pick("returning"),
          },
          {
            label: "Đã giao quá hạn chưa được trả",
            value: sum?.unpaidOverdue ?? "—",
            tone: sum?.unpaidOverdue ? "text-red-600" : "",
            active: quick === "unpaidOverdue",
            onClick: () => pick("unpaidOverdue"),
          },
        ]}
      />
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
            onClick: (r) => {
              setCond("");
              setViewId(r.id);
            },
          },
        ]}
        toolbar={
          <Input
            className="h-9 w-64"
            placeholder="Mã đơn sàn, tên người mua"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
        }
      />
      <FormDialog
        open={!!viewId}
        onOpenChange={(o) => !o && setViewId(null)}
        title={o ? `Đơn ${o.platformOrderNo}` : "Đơn sàn"}
        wide
      >
        {o && (
          <>
            <div className="text-sm text-muted-foreground">
              {o.shop?.name} · {dmyhm(o.orderedAt)} · người mua{" "}
              {o.buyerName ?? "—"} ·{" "}
              <CrmTag items={MP_STATUS} code={o.status} />
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th>Mã sàn</th>
                  <th>Hàng nội bộ</th>
                  <th className="text-right">SL</th>
                  <th className="text-right">Đơn giá</th>
                  <th className="text-right">Người bán giảm</th>
                  <th className="text-right">Giá trị bán</th>
                </tr>
              </thead>
              <tbody>
                {o.lines.map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1">{l.platformSku}</td>
                    <td>
                      {l.product ? (
                        l.product.name
                      ) : (
                        <b className="text-amber-600">Chưa ghép</b>
                      )}
                    </td>
                    <td className="text-right">{Number(l.qty)}</td>
                    <td className="text-right">{money(l.unitPrice)}</td>
                    <td className="text-right">{money(l.sellerDiscount)}</td>
                    <td className="text-right">{money(l.saleAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right text-sm">
              Tiền hàng {money(o.itemsAmount)} − người bán giảm{" "}
              {money(o.sellerDiscount)} = giá trị bán{" "}
              <b>{money(o.saleAmount)}</b>
              {o.settlement &&
                ` · sàn trả ${money(o.settledNet)} (kỳ ${o.settlement.settlementNo})`}
            </div>
            <div className="text-sm">
              <div className="mb-1 font-semibold">Trạng thái nhận từ sàn</div>
              {o.statusHistory.map((h: any, i: number) => (
                <div
                  key={i}
                  className={
                    h.applied ? "" : "text-muted-foreground line-through"
                  }
                >
                  {dmyhm(h.at)} · {MP_STATUS[h.status]?.name ?? h.status}{" "}
                  {!h.applied && "(đến trễ, bỏ qua)"}
                </div>
              ))}
            </div>
            {["returning", "failed_delivery"].includes(o.status) && (
              <div className="flex items-end gap-2 border-t pt-3">
                <Field
                  label="Kho nhận và kiểm hàng hoàn"
                  hint="Chỉ khi kho đã nhận thì mới cộng lại tồn (QT-74)"
                >
                  <Input
                    value={cond}
                    onChange={(e) => setCond(e.target.value)}
                    placeholder="VD: nguyên hộp, nhập lại kho"
                  />
                </Field>
                <Button
                  disabled={!cond.trim()}
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.RECEIVE_RETURN(o.id),
                      body: { condition: cond },
                    })
                  }
                >
                  Xác nhận đã nhận
                </Button>
              </div>
            )}
            {o.returnReceivedAt && (
              <div className="text-sm">
                Kho nhận hàng hoàn lúc {dmyhm(o.returnReceivedAt)}:{" "}
                {o.returnCondition}
              </div>
            )}
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
