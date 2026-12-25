import { INVOICE_STATUS, ORDER_STATUS } from "@/common/enums";
import { CrmTag, dmy, money, PagedTable } from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { usePaged } from "@/hooks/_api";
import { useState } from "react";
import { PORTAL } from "./_tabs";

export default function MoneyTab() {
  const [p1, setP1] = useState({ skip: 0, take: 10 });
  const [p2, setP2] = useState({ skip: 0, take: 10 });
  const orders = usePaged<any>(`${PORTAL}/purchases/pagination`, p1);
  const inv = usePaged<any>(`${PORTAL}/invoices/pagination`, p2);
  const oc: TableColumn<any>[] = [
    { field: "code", header: "Đơn mua", width: 130 },
    {
      field: "orderDate",
      header: "Ngày đặt",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "expectedDeliveryDate",
      header: "Dự kiến giao",
      width: 120,
      body: (r) => dmy(r.expectedDeliveryDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      body: (r) => <CrmTag items={ORDER_STATUS} code={r.status} />,
    },
    {
      field: "grandTotal",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.grandTotal),
    },
  ];
  const ic: TableColumn<any>[] = [
    { field: "invoiceNo", header: "Hóa đơn", width: 130 },
    {
      field: "invoiceDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.invoiceDate),
    },
    {
      field: "dueDate",
      header: "Hạn trả",
      width: 110,
      body: (r) => dmy(r.dueDate),
    },
    {
      field: "total",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.total),
    },
    {
      field: "paidAmount",
      header: "Đã trả",
      width: 140,
      body: (r) => money(r.paidAmount),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      body: (r) => <CrmTag items={INVOICE_STATUS} code={r.status} />,
    },
  ];
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-2 font-semibold">Đơn đặt hàng công ty</h2>
        <PagedTable
          data={orders.data}
          total={orders.total}
          loading={orders.isLoading}
          columns={oc}
          page={p1}
          onPage={setP1}
          emptyText="Chưa có đơn"
        />
      </section>
      <section>
        <h2 className="mb-2 font-semibold">Hóa đơn</h2>
        <PagedTable
          data={inv.data}
          total={inv.total}
          loading={inv.isLoading}
          columns={ic}
          page={p2}
          onPage={setP2}
          emptyText="Chưa có hóa đơn"
        />
      </section>
    </div>
  );
}
