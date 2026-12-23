import { ROUTES } from "@/common/constants";
import {
  CREDIT_CONTROL,
  crmOptions,
  enumLabel,
  ORDER_STATUS,
  QUOTATION_STATUS,
} from "@/common/enums";
import { CrmTag, dmy, money, PromptDialog } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  orderHooks,
  quotationHooks,
  useCredit,
  useSetCredit,
} from "@/hooks/sales";
import { FilePlus2, ShoppingCart, Wallet } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const S = ROUTES.MAIN.SALES.children;

/** Hạn mức nợ (QT-19, QT-33), báo giá và đơn hàng của khách. */
export function CustomerCreditTab({ customerId }: { customerId: string }) {
  const navigate = useNavigate();
  const { data } = useCredit(customerId);
  const setCredit = useSetCredit(customerId);
  const quotes = quotationHooks.usePagination({
    skip: 0,
    take: 20,
    where: { customerId },
  });
  const orders = orderHooks.usePagination({
    skip: 0,
    take: 20,
    where: { customerId },
  });
  const [open, setOpen] = useState(false);
  const c = data?.credit;

  return (
    <div className="flex flex-col gap-6 p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Hạn mức nợ</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            <Wallet className="size-3.5" /> Đặt hạn mức
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm md:grid-cols-5">
          <div>
            <div className="text-xs text-muted-foreground">Hạn mức</div>
            <b>{c ? money(c.creditLimit) : "Chưa đặt"}</b>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Khi vượt</div>
            <b>{c ? enumLabel(CREDIT_CONTROL, c.controlLevel) : "—"}</b>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Hiệu lực từ</div>
            <b>{c ? dmy(c.effectiveFrom) : "—"}</b>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Nợ dự kiến</div>
            <b>{money(data?.exposure ?? 0)}</b>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Còn được</div>
            <b className={Number(data?.available) < 0 ? "text-red-600" : ""}>
              {data?.available == null ? "—" : money(data.available)}
            </b>
          </div>
          <p className="col-span-full text-xs text-muted-foreground">
            Nợ dự kiến = tổng các đơn đã xác nhận chưa xuất hóa đơn đủ (đơn đã
            đóng chỉ tính phần đã giao). Chỉ kế toán công nợ hoặc giám đốc đặt
            hạn mức; người phụ trách khách không tự đặt.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Báo giá ({quotes.total})</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              navigate(
                `${S.QUOTATION.children.ADD.path}?customerId=${customerId}`,
              )
            }
          >
            <FilePlus2 className="size-3.5" /> Tạo báo giá
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {quotes.data.map((q) => (
            <button
              key={q.id}
              className="flex items-center justify-between rounded-md border p-2 text-left text-sm hover:border-primary"
              onClick={() =>
                navigate(S.QUOTATION.children.DETAIL.path.replace(":id", q.id))
              }
            >
              <span>
                {q.code} lần {q.revision} · {dmy(q.quoteDate)}
              </span>
              <span className="flex items-center gap-2">
                {money(q.grandTotal)}{" "}
                <CrmTag items={QUOTATION_STATUS} code={q.status} />
              </span>
            </button>
          ))}
          {!quotes.data.length && (
            <p className="text-sm text-muted-foreground">Chưa có báo giá.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Đơn hàng ({orders.total})</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              navigate(
                `${S.SALES_ORDER.children.ADD.path}?customerId=${customerId}`,
              )
            }
          >
            <ShoppingCart className="size-3.5" /> Tạo đơn
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {orders.data.map((o) => (
            <button
              key={o.id}
              className="flex items-center justify-between rounded-md border p-2 text-left text-sm hover:border-primary"
              onClick={() =>
                navigate(
                  S.SALES_ORDER.children.DETAIL.path.replace(":id", o.id),
                )
              }
            >
              <span>
                {o.code} · {dmy(o.orderDate)}
              </span>
              <span className="flex items-center gap-2">
                {money(o.grandTotal)}{" "}
                <CrmTag items={ORDER_STATUS} code={o.status} />
              </span>
            </button>
          ))}
          {!orders.data.length && (
            <p className="text-sm text-muted-foreground">Chưa có đơn hàng.</p>
          )}
        </CardContent>
      </Card>

      <PromptDialog
        open={open}
        onOpenChange={setOpen}
        title="Đặt hạn mức nợ"
        fields={[
          {
            name: "creditLimit",
            label: "Hạn mức (₫)",
            type: "number",
            required: true,
            defaultValue: c ? Number(c.creditLimit) : "",
          },
          {
            name: "controlLevel",
            label: "Khi vượt hạn mức",
            type: "select",
            required: true,
            options: crmOptions.creditControl,
            defaultValue: c?.controlLevel ?? "block",
          },
          {
            name: "maxOverdueDays",
            label: "Số ngày quá hạn cho phép",
            type: "number",
            defaultValue: c?.maxOverdueDays ?? 0,
          },
          { name: "effectiveFrom", label: "Hiệu lực từ", type: "date" },
        ]}
        onSubmit={(v) => setCredit.mutate(v as any)}
      />
    </div>
  );
}
