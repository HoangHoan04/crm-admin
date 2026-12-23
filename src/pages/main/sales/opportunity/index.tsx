import { ROUTES } from "@/common/constants";
import {
  crmOptions,
  FORECAST_CATEGORY,
  OPPORTUNITY_STATUS,
} from "@/common/enums";
import { CrmTag, dmy, money, percent } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import type {
  OpportunityDto,
  OpportunityFilterDto,
  PaginationDto,
} from "@/dto";
import { useSalesStageOptions } from "@/hooks/catalog";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { opportunityHooks } from "@/hooks/opportunity";
import { useRouter } from "@/routes/hooks";
import { Columns3, Edit, Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SALES.children.OPPORTUNITY;
const initFilter: OpportunityFilterDto = { status: "open" };

export default function OpportunityListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<OpportunityFilterDto>(initFilter);
  const [pagination, setPagination] = useState<
    PaginationDto<OpportunityFilterDto>
  >({ skip: 0, take: 20, where: initFilter });
  const { data, total, isLoading, refetch } =
    opportunityHooks.usePagination(pagination);
  const { data: stages } = useSalesStageOptions();
  const { data: employees } = useEmployeeSelectBox();

  const filterFields: FilterField[] = [
    {
      key: "keyword",
      label: "Tìm kiếm",
      type: "input",
      placeholder: "Mã hoặc tên cơ hội",
      col: 6,
    },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.opportunityStatus,
      col: 6,
    },
    {
      key: "salesStageId",
      label: "Giai đoạn",
      type: "select",
      options: stages,
      col: 6,
    },
    {
      key: "ownerEmployeeId",
      label: "Phụ trách",
      type: "select",
      options: employees as any,
      col: 6,
    },
  ];

  const columns: TableColumn<OpportunityDto>[] = [
    { field: "code", header: "Mã", width: 140, frozen: true },
    { field: "name", header: "Tên cơ hội", width: 240 },
    {
      field: "customer",
      header: "Khách hàng",
      width: 220,
      body: (r) => r.customer?.name ?? "—",
    },
    {
      field: "salesStage",
      header: "Giai đoạn",
      width: 150,
      body: (r) => r.salesStage?.name ?? "—",
    },
    {
      field: "amount",
      header: "Giá trị",
      width: 150,
      align: "right",
      body: (r) => money(r.amount),
    },
    {
      field: "probability",
      header: "Xác suất",
      width: 100,
      align: "right",
      body: (r) => percent(r.probability),
    },
    {
      field: "weightedAmount",
      header: "Gia quyền",
      width: 150,
      align: "right",
      body: (r) => money(r.weightedAmount),
    },
    {
      field: "expectedCloseDate",
      header: "Dự kiến chốt",
      width: 130,
      body: (r) => (
        <span>
          {dmy(r.expectedCloseDate)}
          {r.closeDateChangeCount > 0 && (
            <span className="ml-1 text-xs text-amber-600">
              (lùi {r.closeDateChangeCount})
            </span>
          )}
        </span>
      ),
    },
    {
      field: "forecastCategory",
      header: "Nhóm dự báo",
      width: 150,
      body: (r) => (
        <CrmTag items={FORECAST_CATEGORY} code={r.forecastCategory} />
      ),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) => <CrmTag items={OPPORTUNITY_STATUS} code={r.status} />,
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 170,
      body: (r) => r.ownerEmployee?.fullName ?? "—",
    },
  ];

  const rowActions: RowAction<OpportunityDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem",
      severity: "info",
      onClick: (r) => router.push(R.children.DETAIL.path.replace(":id", r.id)),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Sửa",
      severity: "warning",
      visible: (r) => r.status === "open",
      onClick: (r) => router.push(R.children.EDIT.path.replace(":id", r.id)),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as OpportunityFilterDto)}
        onSearch={() =>
          setPagination((p) => ({ ...p, skip: 0, where: { ...filter } }))
        }
        onClear={() => {
          setFilter({});
          setPagination((p) => ({ ...p, skip: 0, where: {} }));
        }}
      />
      <TableCustom<OpportunityDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có cơ hội"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total,
          showTotal: true,
        }}
        onPageChange={(page, pageSize) =>
          setPagination((p) => ({
            ...p,
            skip: (page - 1) * pageSize,
            take: pageSize,
          }))
        }
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex gap-2">
              <RowActions
                actions={[
                  CommonActions.create(() => router.push(R.children.ADD.path)),
                ]}
                justify="start"
                gap="medium"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(R.children.PIPELINE.path)}
              >
                <Columns3 className="size-3.5" /> Bảng giai đoạn
              </Button>
            </div>
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
    </BaseView>
  );
}
