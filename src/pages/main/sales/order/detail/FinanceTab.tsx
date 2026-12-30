import { INVOICE_KIND, RETURN_STATUS } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  EmployeeSelect,
  money,
  PaymentQr,
} from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { InvoiceDetail, InvoiceStatusTag } from "@/pages/main/finance/invoice";
import { PaymentDialog } from "@/pages/main/finance/payment";
import { ReturnDialog } from "@/pages/main/finance/sales-return";
import { useUser } from "@/store/authStore";
import { canAccessRoute } from "@/utils/permission.util";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

/** Chia hoa hồng trên đơn; tổng phải bằng 100% (QT-53). */
function Splits({ orderId }: { orderId: string }) {
  const url = `${API}/commissions/splits/${orderId}`;
  const { data } = useGet<any>(url);
  const [rows, setRows] = useState<
    { employeeId: string; sharePercent: string }[]
  >([]);
  const [pick, setPick] = useState("");
  useEffect(() => {
    setRows(
      (data?.data ?? []).map((s: any) => ({
        employeeId: s.employeeId,
        name: s.employee?.fullName ?? s.employeeName,
        sharePercent: String(Number(s.sharePercent)),
      })),
    );
  }, [data]);
  const act = useAct([[url]]);
  const sum = rows.reduce((s, r) => s + Number(r.sharePercent || 0), 0);
  return (
    <div className="flex flex-col gap-2 text-sm">
      {rows.map((r: any, i) => (
        <div
          key={r.employeeId}
          className="grid grid-cols-[1fr_110px_auto] items-center gap-2"
        >
          <span>{r.name ?? r.employeeId}</span>
          <Input
            type="number"
            className="h-8"
            value={r.sharePercent}
            onChange={(e) =>
              setRows(
                rows.map((x, j) =>
                  j === i ? { ...x, sharePercent: e.target.value } : x,
                ),
              )
            }
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setRows(rows.filter((_, j) => j !== i))}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
      <div className="flex gap-2">
        <div className="flex-1">
          <EmployeeSelect
            value={pick}
            onChange={setPick}
            placeholder="Thêm người được chia"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={!pick || rows.some((r) => r.employeeId === pick)}
          onClick={() => {
            setRows([...rows, { employeeId: pick, sharePercent: "0" }]);
            setPick("");
          }}
        >
          Thêm
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <span
          className={
            sum === 100 ? "text-green-700" : "font-semibold text-red-600"
          }
        >
          Tổng {sum}%
        </span>
        <Button
          size="sm"
          disabled={sum !== 100}
          onClick={() =>
            act.mutate({
              method: "put",
              url,
              body: {
                splits: rows.map((r) => ({
                  employeeId: r.employeeId,
                  sharePercent: Number(r.sharePercent),
                })),
              },
            })
          }
        >
          Lưu tỷ lệ chia
        </Button>
      </div>
      <span className="text-xs text-muted-foreground">
        Chỉ trưởng nhóm hoặc giám đốc sửa được. Hoa hồng tính khi thu tiền, theo
        chính sách tại ngày xác nhận đơn.
      </span>
    </div>
  );
}

export default function OrderFinanceTab({ order }: { order: any }) {
  const inv = usePaged<any>(`${API}/invoices/pagination`, {
    skip: 0,
    take: 50,
    where: { salesOrderId: order.id },
  });
  const ret = usePaged<any>(`${API}/sales-returns/pagination`, {
    skip: 0,
    take: 50,
    where: { salesOrderId: order.id },
  });
  // Vai trò bán hàng mặc định không vào được phiếu thu, khi đó ẩn phần này.
  const canPay = canAccessRoute(useUser(), "PAYMENT");
  const pay = usePaged<any>(
    `${API}/payments/pagination`,
    { skip: 0, take: 50, where: { customerId: order.customerId } },
    canPay,
  );
  const deposits = pay.data.filter((p) => p.salesOrderId === order.id);
  const [view, setView] = useState<string | null>(null);
  const [deposit, setDeposit] = useState(false);
  const [returning, setReturning] = useState(false);
  const act = useAct([[`${API}/invoices/pagination`]]);
  const canRequest = (order.lines ?? []).some(
    (l: any) => Number(l.deliveredQty) > Number(l.billedQty ?? 0),
  );
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Hóa đơn</CardTitle>
          {canRequest && (
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                act.mutate({
                  method: "post",
                  url: `${API}/invoices/from-order/${order.id}`,
                })
              }
            >
              Đề nghị xuất hóa đơn phần đã giao
            </Button>
          )}
        </CardHeader>
        <CardContent className="text-sm">
          {inv.data.map((i) => (
            <button
              type="button"
              key={i.id}
              className="flex w-full justify-between border-b py-1.5 text-left last:border-0 hover:bg-muted"
              onClick={() => setView(i.id)}
            >
              <span>
                {i.code}
                {i.invoiceNo ? ` · số ${i.invoiceNo}` : ""}{" "}
                <CrmTag items={INVOICE_KIND} code={i.kind} />{" "}
                <InvoiceStatusTag i={i} />
              </span>
              <span>
                {money(i.total)} · còn {money(i.outstanding)}
              </span>
            </button>
          ))}
          {!inv.data.length && (
            <div className="text-muted-foreground">
              Hóa đơn được đề nghị tự động khi giao hàng.
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Tiền cọc của đơn</CardTitle>
          {canPay && ["confirmed", "on_hold"].includes(order.status) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDeposit(true)}
            >
              Thu cọc
            </Button>
          )}
        </CardHeader>
        <CardContent className="text-sm">
          {deposits.map((p) => (
            <div
              key={p.id}
              className="flex justify-between border-b py-1.5 last:border-0"
            >
              <span>
                {p.code} · {dmy(p.receivedDate)}
              </span>
              <span>
                {money(p.amount)}
                {Number(p.unallocatedAmount) > 0
                  ? ` (chờ gắn ${money(p.unallocatedAmount)})`
                  : ""}
              </span>
            </div>
          ))}
          {!deposits.length && (
            <div className="text-muted-foreground">
              {canPay
                ? "Chưa thu cọc. Tiền cọc làm giảm nợ dự kiến khi xét hạn mức."
                : "Kế toán ghi nhận tiền cọc. Gửi khách mã bên dưới để chuyển khoản."}
            </div>
          )}
          <PaymentQr kind="order" id={order.id} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Trả hàng</CardTitle>
          {(order.lines ?? []).some((l: any) => Number(l.deliveredQty) > 0) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setReturning(true)}
            >
              Lập phiếu trả
            </Button>
          )}
        </CardHeader>
        <CardContent className="text-sm">
          {ret.data.map((r) => (
            <div
              key={r.id}
              className="flex justify-between border-b py-1.5 last:border-0"
            >
              <span>
                {r.code} · {r.reason}{" "}
                <CrmTag items={RETURN_STATUS} code={r.status} />
              </span>
              <span>{money(r.total)}</span>
            </div>
          ))}
          {!ret.data.length && (
            <div className="text-muted-foreground">Không có</div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Chia hoa hồng
            {order.commissionRate ? ` · ${Number(order.commissionRate)}%` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Splits orderId={order.id} />
        </CardContent>
      </Card>
      {view && <InvoiceDetail id={view} onClose={() => setView(null)} />}
      {deposit && (
        <PaymentDialog
          open
          onOpenChange={setDeposit}
          customer={{
            id: order.customerId,
            name: order.customer?.name ?? order.customerName,
          }}
          salesOrderId={order.id}
        />
      )}
      {returning && (
        <ReturnDialog order={order} onClose={() => setReturning(false)} />
      )}
    </div>
  );
}
