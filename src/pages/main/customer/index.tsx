import { ROUTES } from "@/common/constants";
import {
  ACTIVE_FILTER,
  CHANNEL_ROLE,
  crmOptions,
  CUSTOMER_TYPE,
} from "@/common/enums";
import { ActiveTag, CrmTag } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { CustomerDto, CustomerFilterDto, PaginationDto } from "@/dto";
import { useCustomerGroupOptions, useTerritoryOptions } from "@/hooks/catalog";
import { customerHooks } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { useRouter } from "@/routes/hooks";
import { Edit, Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER;
const initFilter: CustomerFilterDto = {};

export default function CustomerListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<CustomerFilterDto>(initFilter);
  const [pagination, setPagination] = useState<
    PaginationDto<CustomerFilterDto>
  >({ skip: 0, take: 20, where: initFilter });
  const { data, total, isLoading, refetch } =
    customerHooks.usePagination(pagination);
  const { data: groups } = useCustomerGroupOptions();
  const { data: territories } = useTerritoryOptions();
  const { data: employees } = useEmployeeSelectBox();

  const filterFields: FilterField[] = [
    { key: "name", label: "Tên khách hàng", type: "input", col: 6 },
    { key: "code", label: "Mã", type: "input", col: 6 },
    { key: "taxCode", label: "Mã số thuế", type: "input", col: 6 },
    { key: "phone", label: "Điện thoại", type: "input", col: 6 },
    {
      key: "customerType",
      label: "Loại hình",
      type: "select",
      options: crmOptions.customerType,
      col: 6,
    },
    {
      key: "customerGroupId",
      label: "Loại khách hàng",
      type: "select",
      options: groups,
      col: 6,
    },
    {
      key: "territoryId",
      label: "Khu vực",
      type: "select",
      options: territories,
      col: 6,
    },
    {
      key: "ownerEmployeeId",
      label: "Phụ trách",
      type: "select",
      options: employees as any,
      col: 6,
    },
    {
      key: "channelRole",
      label: "Vai trò kênh",
      type: "select",
      options: crmOptions.channelRole,
      col: 6,
    },
    {
      key: "isActive",
      label: "Trạng thái",
      type: "select",
      options: ACTIVE_FILTER as any,
      col: 6,
    },
  ];

  const columns: TableColumn<CustomerDto>[] = [
    { field: "code", header: "Mã", width: 140, frozen: true },
    { field: "name", header: "Tên khách hàng", width: 260 },
    {
      field: "customerType",
      header: "Loại hình",
      width: 130,
      body: (r) => <CrmTag items={CUSTOMER_TYPE} code={r.customerType} />,
    },
    { field: "taxCode", header: "Mã số thuế", width: 140 },
    { field: "phone", header: "Điện thoại", width: 140 },
    { field: "email", header: "Email", width: 200 },
    {
      field: "channelRole",
      header: "Vai trò kênh",
      width: 150,
      body: (r) => <CrmTag items={CHANNEL_ROLE} code={r.channelRole} />,
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 180,
      body: (r) => r.ownerEmployee?.fullName ?? "—",
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 140,
      align: "center",
      body: (r) => <ActiveTag isActive={r.isActive} />,
    },
  ];

  const rowActions: RowAction<CustomerDto>[] = [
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
      onClick: (r) => router.push(R.children.EDIT.path.replace(":id", r.id)),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as CustomerFilterDto)}
        onSearch={() =>
          setPagination((p) => ({ ...p, skip: 0, where: { ...filter } }))
        }
        onClear={() => {
          setFilter(initFilter);
          setPagination((p) => ({ ...p, skip: 0, where: initFilter }));
        }}
      />
      <TableCustom<CustomerDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có khách hàng"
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
