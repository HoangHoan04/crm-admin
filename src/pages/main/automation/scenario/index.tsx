import { ROUTES } from "@/common/constants";
import { AUTOMATION_STATUS, AUTOMATION_TRIGGER } from "@/common/enums";
import { API, CrmTag } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useGet } from "@/hooks/_api";
import { Eye, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const DETAIL =
  ROUTES.MAIN.AUTOMATION_GROUP.children.AUTOMATION.children.DETAIL.path;

export default function ScenarioListPage() {
  const nav = useNavigate();
  const { data, isLoading } = useGet<any>(`${API}/automations`);
  const open = (id: string) => nav(DETAIL.replace(":id", id));
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Kịch bản", width: 260 },
    {
      field: "trigger",
      header: "Bắt đầu khi",
      width: 210,
      body: (r) =>
        (AUTOMATION_TRIGGER[r.trigger?.type]?.name ?? "—") +
        (r.trigger?.days ? ` (${r.trigger.days} ngày)` : ""),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={AUTOMATION_STATUS} code={r.status} />,
    },
    { field: "enrolled", header: "Đã vào", width: 90 },
    { field: "running", header: "Đang chạy", width: 100 },
    { field: "completed", header: "Đi hết", width: 90 },
    { field: "converted", header: "Đã mua", width: 90 },
  ];
  return (
    <BaseView>
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có kịch bản"
        rowActions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem và sửa",
            severity: "info",
            onClick: (r) => open(r.id),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button size="sm" onClick={() => open("new")}>
              <Plus className="size-3.5" /> Tạo kịch bản
            </Button>
          ),
        }}
      />
    </BaseView>
  );
}
