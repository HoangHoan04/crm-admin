import { API, dmy, dmyhm, money } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { useAct, useGet } from "@/hooks/_api";
import { Hand } from "lucide-react";

const EP = `${API}/opportunities`;

/** Cơ hội bị bỏ lâu không chăm, ai nhận thì thành người phụ trách. */
export default function OpportunityPoolPage() {
  const { data, isLoading } = useGet<any>(`${EP}/pool`);
  const act = useAct([[`${EP}/pool`], [`${EP}/pagination`]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Cơ hội", width: 260 },
    { field: "customerName", header: "Khách hàng", width: 220 },
    { field: "stageName", header: "Giai đoạn", width: 140 },
    {
      field: "amount",
      header: "Giá trị",
      width: 140,
      body: (r) => money(r.amount),
    },
    {
      field: "expectedCloseDate",
      header: "Dự kiến chốt",
      width: 120,
      body: (r) => dmy(r.expectedCloseDate),
    },
    { field: "lastOwnerName", header: "Người giữ trước", width: 170 },
    {
      field: "pooledAt",
      header: "Vào bể lúc",
      width: 150,
      body: (r) => dmyhm(r.pooledAt),
    },
  ];
  return (
    <BaseView>
      <p className="mb-3 text-sm text-muted-foreground">
        Cơ hội quá lâu không có hoạt động sẽ báo người phụ trách, sau đó chuyển
        về đây để người khác nhận.
      </p>
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Bể đang trống"
        rowActions={[
          {
            key: "c",
            icon: <Hand className="size-3.5" />,
            tooltip: "Nhận cơ hội này",
            severity: "success",
            onClick: (r) =>
              act.mutate({ method: "post", url: `${EP}/${r.id}/claim` }),
          },
        ]}
      />
    </BaseView>
  );
}
