import { CLAIM_STATUS } from "@/common/enums";
import { CrmTag, dmy, money, PagedTable } from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import { usePaged } from "@/hooks/_api";
import { MessageSquarePlus } from "lucide-react";
import { useState } from "react";
import { CUSTOMER_PORTAL } from "./_tabs";

export default function WarrantyTab({
  onRequest,
}: {
  onRequest: (warrantyId: string) => void;
}) {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${CUSTOMER_PORTAL}/warranties/pagination`, page);
  const columns: TableColumn<any>[] = [
    { field: "productName", header: "Sản phẩm", width: 200 },
    { field: "serialNo", header: "Số sê-ri", width: 150 },
    {
      field: "deliveredDate",
      header: "Ngày giao",
      width: 110,
      body: (r) => dmy(r.deliveredDate),
    },
    {
      field: "expiresAt",
      header: "Bảo hành đến",
      width: 170,
      body: (r) => (
        <span className="flex items-center gap-2">
          {dmy(r.expiresAt)}
          <StatusTag
            severity={r.valid ? "success" : "secondary"}
            value={r.valid ? "Còn hạn" : "Hết hạn"}
          />
        </span>
      ),
    },
    {
      field: "claims",
      header: "Lần bảo hành",
      width: 260,
      body: (r) =>
        r.claims?.length ? (
          <div className="flex flex-col gap-1">
            {r.claims.map((c: any) => (
              <span key={c.code} className="flex flex-wrap items-center gap-2">
                {c.code} nhận {dmy(c.receivedAt)}
                <CrmTag items={CLAIM_STATUS} code={c.status} />
                {Number(c.repairFee) > 0 && `Phí ${money(c.repairFee)}`}
              </span>
            ))}
          </div>
        ) : (
          "Chưa có"
        ),
    },
  ];
  return (
    <PagedTable
      data={q.data}
      total={q.total}
      loading={q.isLoading}
      columns={columns}
      actions={[
        {
          key: "ask",
          tooltip: "Báo hỏng, yêu cầu bảo hành",
          icon: <MessageSquarePlus className="size-4" />,
          onClick: (r) => onRequest(r.id),
        },
      ]}
      page={page}
      onPage={setPage}
      emptyText="Chưa có sản phẩm đăng ký bảo hành"
    />
  );
}
