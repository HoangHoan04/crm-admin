import { ROUTES } from "@/common/constants";
import { crmOptions, LEAD_RATING, LEAD_STATUS } from "@/common/enums";
import { CrmTag, dmyhm, money } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { LeadDto, LeadFilterDto, PaginationDto } from "@/dto";
import { useLeadSourceOptions } from "@/hooks/catalog";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { leadHooks } from "@/hooks/lead";
import { useRouter } from "@/routes/hooks";
import dayjs from "dayjs";
import { AlarmClock, Edit, Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SALES.children.LEAD;
const initFilter: LeadFilterDto = {};

/** Quá hạn liên hệ lần đầu (QT-11). */
export const isOverdue = (l: LeadDto) =>
  !l.firstContactedAt &&
  !!l.firstContactDueAt &&
  dayjs(l.firstContactDueAt).isBefore(dayjs()) &&
  !["converted", "disqualified"].includes(l.status);

export default function LeadListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<LeadFilterDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<LeadFilterDto>>({
    skip: 0,
    take: 20,
    where: initFilter,
  });
  const { data, total, isLoading, refetch } =
    leadHooks.usePagination(pagination);
  const { data: sources } = useLeadSourceOptions();
  const { data: employees } = useEmployeeSelectBox();

  const filterFields: FilterField[] = [
    {
      key: "keyword",
      label: "Tìm kiếm",
      type: "input",
      placeholder: "Tên, công ty, mã, điện thoại",
      col: 8,
    },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.leadStatus,
      col: 4,
    },
    {
      key: "rating",
      label: "Đánh giá",
      type: "select",
      options: crmOptions.leadRating,
      col: 4,
    },
    {
      key: "leadSourceId",
      label: "Nguồn",
      type: "select",
      options: sources,
      col: 4,
    },
    {
      key: "ownerEmployeeId",
      label: "Phụ trách",
      type: "select",
      options: employees as any,
      col: 4,
    },
    {
      key: "overdueFirstContact",
      label: "Quá hạn liên hệ",
      type: "select",
      options: [{ label: "Chỉ hiện quá hạn", value: true }] as any,
      col: 4,
    },
  ];

  const columns: TableColumn<LeadDto>[] = [
    { field: "code", header: "Mã", width: 140, frozen: true },
    {
      field: "fullName",
      header: "Họ tên",
      width: 200,
      body: (r) => (
        <span className="flex items-center gap-1">
          {isOverdue(r) && (
            <AlarmClock
              className="size-3.5 text-red-500"
              aria-label="Quá hạn liên hệ"
            />
          )}
          {r.fullName}
        </span>
      ),
    },
    { field: "companyName", header: "Công ty", width: 200 },
    { field: "phone", header: "Điện thoại", width: 130 },
    {
      field: "leadSource",
      header: "Nguồn",
      width: 150,
      body: (r) => r.leadSource?.name ?? "—",
    },
    {
      field: "expectedAmount",
      header: "Giá trị dự kiến",
      width: 150,
      align: "right",
      body: (r) => money(r.expectedAmount),
    },
    {
      field: "rating",
      header: "Đánh giá",
      width: 100,
      body: (r) => <CrmTag items={LEAD_RATING} code={r.rating} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={LEAD_STATUS} code={r.status} />,
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 170,
      body: (r) => r.ownerEmployee?.fullName ?? "Chưa giao",
    },
    {
      field: "firstContactDueAt",
      header: "Hạn liên hệ",
      width: 150,
      body: (r) =>
        r.firstContactedAt ? "Đã liên hệ" : dmyhm(r.firstContactDueAt),
    },
  ];

  const rowActions: RowAction<LeadDto>[] = [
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
      visible: (r) => r.status !== "converted",
      onClick: (r) => router.push(R.children.EDIT.path.replace(":id", r.id)),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as LeadFilterDto)}
        onSearch={() =>
          setPagination((p) => ({ ...p, skip: 0, where: { ...filter } }))
        }
        onClear={() => {
          setFilter(initFilter);
          setPagination((p) => ({ ...p, skip: 0, where: initFilter }));
        }}
      />
      <TableCustom<LeadDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có tiềm năng"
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
            <RowActions
              actions={[
                CommonActions.create(() => router.push(R.children.ADD.path)),
              ]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
    </BaseView>
  );
}
