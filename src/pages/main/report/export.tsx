import { API, dmyhm, downloadText } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useAct, useGet } from "@/hooks/_api";
import { Download } from "lucide-react";

const EP = `${API}/exports`;

export default function ExportPage() {
  const { data, isLoading } = useGet<any>(`${EP}/log`);
  const act = useAct([[`${EP}/log`]], (r) => {
    const d = r?.data ?? r;
    if (d?.content) downloadText(d.filename, d.content);
  });
  const columns: TableColumn<any>[] = [
    {
      field: "createdDate",
      header: "Lúc",
      width: 160,
      body: (r) => dmyhm(r.createdDate),
    },
    { field: "actorCode", header: "Mã", width: 100 },
    { field: "actorName", header: "Người xuất", width: 180 },
    { field: "description", header: "Nội dung", width: 360 },
  ];
  return (
    <BaseView>
      <div className="mb-3 rounded-md border p-3 text-sm">
        <div className="mb-2">
          Xuất danh sách khách hàng cần quyền riêng; mọi lần xuất được ghi nhật
          ký (người, lúc, số dòng). Tệp có cột cho biết khách có đồng ý nhận
          quảng cáo hay không; chỉ gửi quảng cáo cho khách "Có".
        </div>
        <Button
          size="sm"
          onClick={() => act.mutate({ method: "post", url: `${EP}/customers` })}
        >
          <Download className="size-3.5" /> Xuất danh sách khách hàng (CSV)
        </Button>
      </div>
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có lần xuất nào"
      />
    </BaseView>
  );
}
