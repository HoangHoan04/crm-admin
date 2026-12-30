import { INVOICE_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  FormDialog,
  money,
  PagedTable,
  PaymentQr,
  today,
} from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { usePaged } from "@/hooks/_api";
import { QrCode } from "lucide-react";
import { useState } from "react";
import { CUSTOMER_PORTAL } from "./_tabs";

const EP = `${CUSTOMER_PORTAL}/invoices`;

export default function InvoicesTab() {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${EP}/pagination`, page);
  const [pay, setPay] = useState<any>(null);
  const columns: TableColumn<any>[] = [
    {
      field: "invoiceNo",
      header: "Hóa đơn",
      width: 130,
      body: (r) => r.invoiceNo ?? r.code,
    },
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
      body: (r) => (
        <span
          className={
            Number(r.outstanding) > 0 && r.dueDate && r.dueDate < today()
              ? "font-semibold text-red-600"
              : ""
          }
        >
          {dmy(r.dueDate)}
        </span>
      ),
    },
    {
      field: "total",
      header: "Tổng tiền",
      width: 140,
      body: (r) => money(r.total),
    },
    {
      field: "outstanding",
      header: "Còn phải trả",
      width: 140,
      body: (r) => money(r.outstanding),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 150,
      body: (r) =>
        r.kind === "credit_note" ? (
          "Hóa đơn giảm trừ"
        ) : r.status === "issued" ? (
          "Chưa thanh toán"
        ) : r.status === "partially_paid" ? (
          "Đã trả một phần"
        ) : (
          <CrmTag items={INVOICE_STATUS} code={r.status} />
        ),
    },
  ];
  return (
    <>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        actions={[
          {
            key: "pay",
            tooltip: "Mã chuyển khoản",
            icon: <QrCode className="size-4" />,
            visible: (r) => Number(r.outstanding) > 0,
            onClick: setPay,
          },
        ]}
        page={page}
        onPage={setPage}
        emptyText="Chưa có hóa đơn"
      />
      <FormDialog
        open={!!pay}
        onOpenChange={(o) => !o && setPay(null)}
        title={`Thanh toán hóa đơn ${pay?.invoiceNo ?? pay?.code ?? ""}`}
        description="Giữ nguyên nội dung chuyển khoản để công ty ghi nhận đúng hóa đơn. Nếu không thấy mã, vui lòng liên hệ nhân viên phụ trách."
      >
        {pay && <PaymentQr url={`${EP}/${pay.id}/payment-qr`} />}
      </FormDialog>
    </>
  );
}
