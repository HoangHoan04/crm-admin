import { PAY_METHOD, POS_SALE_TYPE } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  money,
  PagedTable,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.POS_SALE;

export default function PosSaleListPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [type, setType] = useState<"" | "sale" | "return">("");
  const [kw, setKw] = useState("");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: { saleType: type || undefined, keyword: kw || undefined },
  });
  const [viewId, setViewId] = useState<string | null>(null);
  const { data: d } = useGet<any>(viewId ? EP.DETAIL(viewId) : null);
  const s = d?.data;
  const [reason, setReason] = useState("");
  const act = useAct([
    [EP.PAGINATION],
    viewId ? [EP.DETAIL(viewId)] : [EP.PAGINATION],
  ]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Số hóa đơn", width: 140 },
    {
      field: "soldAt",
      header: "Lúc",
      width: 150,
      body: (r) => dmyhm(r.soldAt),
    },
    {
      field: "saleType",
      header: "Loại",
      width: 100,
      body: (r) => <CrmTag items={POS_SALE_TYPE} code={r.saleType} />,
    },
    {
      field: "customer",
      header: "Khách",
      width: 200,
      body: (r) => r.customer?.name,
    },
    {
      field: "customerPhone",
      header: "SĐT tích điểm",
      width: 130,
      body: (r) => r.customerPhone ?? "—",
    },
    {
      field: "grandTotal",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.grandTotal),
    },
    {
      field: "payments",
      header: "Thanh toán",
      width: 260,
      body: (r) =>
        r.payments
          .map((p: any) => `${PAY_METHOD[p.method]?.name} ${money(p.amount)}`)
          .join(", "),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) =>
        r.status === "cancelled" ? (
          <b className="text-red-600">Đã hủy</b>
        ) : (
          "Hoàn tất"
        ),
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
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) => {
              setReason("");
              setViewId(r.id);
            },
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <QuickFilters
              items={[
                ["", "Tất cả"],
                ["sale", "Bán"],
                ["return", "Trả hàng"],
              ]}
              value={type}
              onChange={setType}
            />
            <Input
              className="h-9 w-56"
              placeholder="Số hóa đơn hoặc SĐT"
              value={kw}
              onChange={(e) => setKw(e.target.value)}
            />
          </div>
        }
      />
      <FormDialog
        open={!!viewId}
        onOpenChange={(o) => !o && setViewId(null)}
        title={s ? `Hóa đơn ${s.code}` : "Hóa đơn"}
        wide
      >
        {s && (
          <>
            <div className="text-sm text-muted-foreground">
              {dmyhm(s.soldAt)} · ca {s.shift?.code} · {s.customer?.name}{" "}
              {s.status === "cancelled" && (
                <b className="text-red-600">· ĐÃ HỦY</b>
              )}
            </div>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th>Hàng</th>
                  <th className="text-right">SL</th>
                  <th className="text-right">Đơn giá</th>
                  <th className="text-right">Giảm</th>
                  <th className="text-right">Thuế</th>
                  <th className="text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {s.lines.map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1">
                      {l.description}{" "}
                      {Number(l.returnedQty) > 0 && (
                        <span className="text-amber-600">
                          (đã trả {Number(l.returnedQty)})
                        </span>
                      )}
                    </td>
                    <td className="text-right">{Number(l.qty)}</td>
                    <td className="text-right">{money(l.unitPrice)}</td>
                    <td className="text-right">{money(l.discountAmount)}</td>
                    <td className="text-right">{money(l.vatAmount)}</td>
                    <td className="text-right">{money(l.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-right text-sm">
              Tổng <b>{money(s.grandTotal)}</b> ·{" "}
              {s.payments
                .map(
                  (p: any) =>
                    `${PAY_METHOD[p.method]?.name} ${money(p.amount)}`,
                )
                .join(", ")}
              {Number(s.changeAmount) > 0 && ` · thối ${money(s.changeAmount)}`}
            </div>
            {s.returns?.length > 0 && (
              <div className="text-sm">
                Phiếu trả:{" "}
                {s.returns
                  .map((r: any) => `${r.code} (${money(r.grandTotal)})`)
                  .join(", ")}
              </div>
            )}
            {s.status === "completed" && s.shift?.status === "open" && (
              <div className="flex items-end gap-2 border-t pt-3">
                <Field label="Hủy hóa đơn (quản lý, khi ca còn mở)">
                  <Input
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Lý do hủy"
                  />
                </Field>
                <Button
                  variant="destructive"
                  disabled={!reason.trim()}
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.CANCEL(s.id),
                      body: { note: reason },
                    })
                  }
                >
                  Hủy hóa đơn
                </Button>
              </div>
            )}
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
