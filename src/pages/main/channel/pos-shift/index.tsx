import { PAY_METHOD, SHIFT_STATUS, opts } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.POS_SHIFT;

export default function PosShiftListPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [status, setStatus] = useState("closed");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: { status: status || undefined },
  });
  const [viewId, setViewId] = useState<string | null>(null);
  const { data: d } = useGet<any>(viewId ? EP.DETAIL(viewId) : null);
  const s = d?.data;
  const act = useAct([
    [EP.PAGINATION],
    viewId ? [EP.DETAIL(viewId)] : [EP.PAGINATION],
  ]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Ca", width: 130 },
    {
      field: "posProfile",
      header: "Quầy",
      width: 200,
      body: (r) => r.posProfile?.name,
    },
    {
      field: "cashier",
      header: "Thu ngân",
      width: 170,
      body: (r) => r.cashier?.fullName,
    },
    {
      field: "openedAt",
      header: "Mở",
      width: 150,
      body: (r) => dmyhm(r.openedAt),
    },
    {
      field: "closedAt",
      header: "Đóng",
      width: 150,
      body: (r) => dmyhm(r.closedAt),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={SHIFT_STATUS} code={r.status} />,
    },
    {
      field: "cashDifference",
      header: "Chênh lệch tiền mặt",
      width: 160,
      body: (r) =>
        r.cashDifference == null ? (
          "—"
        ) : (
          <span
            className={
              Number(r.cashDifference) ? "font-semibold text-red-600" : ""
            }
          >
            {money(r.cashDifference)}
          </span>
        ),
    },
  ];
  const f = s?.figures;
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
            onClick: (r) => setViewId(r.id),
          },
        ]}
        toolbar={
          <NativeSelect
            value={status}
            onChange={setStatus}
            options={opts(SHIFT_STATUS)}
            placeholder="Mọi trạng thái"
          />
        }
      />
      <FormDialog
        open={!!viewId}
        onOpenChange={(o) => !o && setViewId(null)}
        title={s ? `Ca ${s.code} · ${s.posProfile?.name}` : "Ca"}
        wide
      >
        {s && (
          <>
            <div className="text-sm text-muted-foreground">
              {s.cashier?.fullName} · mở {dmyhm(s.openedAt)} · đóng{" "}
              {dmyhm(s.closedAt)} ·{" "}
              <CrmTag items={SHIFT_STATUS} code={s.status} />
              {s.approvedByName &&
                ` · duyệt bởi ${s.approvedByName} lúc ${dmyhm(s.approvedAt)}`}
            </div>
            {f ? (
              <>
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="rounded-md border p-2">
                    Bán: <b>{money(f.saleTotal)}</b>
                  </div>
                  <div className="rounded-md border p-2">
                    Trả hàng: <b>{money(f.returnTotal)}</b>
                  </div>
                  <div className="rounded-md border p-2">
                    Nộp/rút:{" "}
                    <b>
                      +{money(f.cashIn)} / −{money(f.cashOut)}
                    </b>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead className="text-left text-xs text-muted-foreground">
                    <tr>
                      <th>Hình thức</th>
                      <th className="text-right">Đầu ca</th>
                      <th className="text-right">Thu</th>
                      <th className="text-right">Hoàn</th>
                      <th className="text-right">Hệ thống</th>
                      <th className="text-right">Thực đếm</th>
                      <th className="text-right">Chênh lệch</th>
                    </tr>
                  </thead>
                  <tbody>
                    {["cash", "card", "qr", "transfer"].map((m) => {
                      const p = s.payments?.find((x: any) => x.method === m);
                      return (
                        <tr key={m} className="border-t">
                          <td className="py-1">{PAY_METHOD[m].name}</td>
                          <td className="text-right">
                            {money(f.opening[m] ?? 0)}
                          </td>
                          <td className="text-right">
                            {money(f.sales[m] ?? 0)}
                          </td>
                          <td className="text-right">
                            {money(f.refunds[m] ?? 0)}
                          </td>
                          <td className="text-right">{money(f.expected[m])}</td>
                          <td className="text-right">
                            {p?.countedAmount == null
                              ? "—"
                              : money(p.countedAmount)}
                          </td>
                          <td
                            className={`text-right font-semibold ${Number(p?.differenceAmount) < 0 ? "text-red-600" : ""}`}
                          >
                            {p?.differenceAmount == null
                              ? "—"
                              : money(p.differenceAmount)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Ca đang mở: chỉ quản lý cửa hàng thấy số hệ thống tính.
              </p>
            )}
            {s.varianceReason && (
              <div className="rounded-md bg-amber-50 p-2 text-sm">
                Lý do chênh lệch: {s.varianceReason}
              </div>
            )}
            {s.moves?.length > 0 && (
              <div className="text-sm">
                {s.moves.map((m: any) => (
                  <div key={m.id}>
                    {dmyhm(m.createdDate)} ·{" "}
                    {m.direction === "in" ? "Nộp" : "Rút"} {money(m.amount)} ·{" "}
                    {m.reason}
                  </div>
                ))}
              </div>
            )}
            {s.status === "closed" && (
              <Button
                onClick={() =>
                  act.mutate({ method: "put", url: EP.APPROVE(s.id) })
                }
              >
                Duyệt ca
              </Button>
            )}
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
