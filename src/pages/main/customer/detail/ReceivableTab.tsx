import { INVOICE_STATUS } from "@/common/enums";
import { API, CrmTag, dmy, money } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePaged } from "@/hooks/_api";
import { CustomerRfm } from "@/pages/main/engagement/rfm";
import { LoyaltyBadge } from "@/pages/main/engagement/loyalty";
import { StatementDialog } from "@/pages/main/finance/aging";
import { InvoiceDetail } from "@/pages/main/finance/invoice";
import { PaymentDialog } from "@/pages/main/finance/payment";
import { useState } from "react";

export default function CustomerReceivableTab({
  customer,
}: {
  customer: { id: string; name: string };
}) {
  const inv = usePaged<any>(`${API}/invoices/pagination`, {
    skip: 0,
    take: 50,
    where: { customerId: customer.id, openOnly: true },
  });
  const pay = usePaged<any>(`${API}/payments/pagination`, {
    skip: 0,
    take: 10,
    where: { customerId: customer.id },
  });
  const [view, setView] = useState<string | null>(null);
  const [st, setSt] = useState(false);
  const [pd, setPd] = useState(false);
  const owed = inv.data.reduce((s, i) => s + Number(i.outstanding || 0), 0);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="md:col-span-2">
        <CardContent className="flex flex-wrap items-center gap-4 pt-4 text-sm">
          <span>
            Còn phải thu: <b className="text-red-600">{money(owed)}</b>
          </span>
          <LoyaltyBadge customerId={customer.id} />
          <CustomerRfm customerId={customer.id} />
          <span className="flex-1" />
          <Button size="sm" variant="outline" onClick={() => setSt(true)}>
            Đối chiếu công nợ
          </Button>
          <Button size="sm" onClick={() => setPd(true)}>
            Ghi phiếu thu
          </Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hóa đơn còn nợ</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          {inv.data.map((i) => (
            <button
              type="button"
              key={i.id}
              onClick={() => setView(i.id)}
              className="flex w-full justify-between border-b py-1.5 text-left last:border-0 hover:bg-muted"
            >
              <span>
                {i.code}
                {i.invoiceNo ? ` · số ${i.invoiceNo}` : ""} · hạn{" "}
                {dmy(i.dueDate)}{" "}
                <CrmTag items={INVOICE_STATUS} code={i.status} />
                {i.daysOverdue > 0 && (
                  <b className="text-red-600"> quá {i.daysOverdue} ngày</b>
                )}
              </span>
              <span>{money(i.outstanding)}</span>
            </button>
          ))}
          {!inv.data.length && (
            <div className="text-muted-foreground">Không còn nợ</div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Phiếu thu gần đây</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          {pay.data.map((p) => (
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
                  ? ` · trả trước ${money(p.unallocatedAmount)}`
                  : ""}
              </span>
            </div>
          ))}
          {!pay.data.length && (
            <div className="text-muted-foreground">Chưa có</div>
          )}
        </CardContent>
      </Card>
      {view && <InvoiceDetail id={view} onClose={() => setView(null)} />}
      {st && (
        <StatementDialog customer={customer} onClose={() => setSt(false)} />
      )}
      {pd && <PaymentDialog open onOpenChange={setPd} customer={customer} />}
    </div>
  );
}
