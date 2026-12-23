import { ROUTES } from "@/common/constants";
import { crmOptions, DELIVERY_STATUS, ORDER_STATUS } from "@/common/enums";
import { CrmTag, dmy, money } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { OrderFilterDto, PaginationDto, SalesOrderDto } from "@/dto";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { orderHooks } from "@/hooks/sales";
import { useRouter } from "@/routes/hooks";
import { Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SALES.children.SALES_ORDER;
const init: OrderFilterDto = {};

export default function OrderListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<OrderFilterDto>(init);
  const [pagination, setPagination] = useState<PaginationDto<OrderFilterDto>>({
    skip: 0,
    take: 20,
    where: init,
  });
  const { data, total, isLoading, refetch } =
    orderHooks.usePagination(pagination);
  const { data: employees } = useEmployeeSelectBox();

  const filterFields: FilterField[] = [
    {
      key: "keyword",
      label: "Tìm kiếm",
      type: "input",
      placeholder: "Mã đơn hoặc tên khách",
      col: 6,
    },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.orderStatus,
      col: 6,
    },
    {
      key: "deliveryStatus",
      label: "Giao hàng",
      type: "select",
      options: crmOptions.deliveryStatus,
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

  const columns: TableColumn<SalesOrderDto>[] = [
    { field: "code", header: "Mã đơn", width: 140, frozen: true },
    {
      field: "customer",
      header: "Khách hàng",
      width: 240,
      body: (r) => r.customer?.name ?? "—",
    },
    {
      field: "orderDate",
      header: "Ngày đặt",
      width: 110,
      body: (r) => dmy(r.orderDate),
    },
    {
      field: "grandTotal",
      header: "Tổng tiền",
      width: 160,
      align: "right",
      body: (r) => money(r.grandTotal),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={ORDER_STATUS} code={r.status} />,
    },
    {
      field: "deliveryStatus",
      header: "Giao hàng",
      width: 140,
      body: (r) => <CrmTag items={DELIVERY_STATUS} code={r.deliveryStatus} />,
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 170,
      body: (r) => r.ownerEmployee?.fullName ?? "—",
    },
  ];

  const rowActions: RowAction<SalesOrderDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem",
      severity: "info",
      onClick: (r) => router.push(R.children.DETAIL.path.replace(":id", r.id)),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as OrderFilterDto)}
        onSearch={() =>
          setPagination((p) => ({ ...p, skip: 0, where: { ...filter } }))
        }
        onClear={() => {
          setFilter(init);
          setPagination((p) => ({ ...p, skip: 0, where: init }));
        }}
      />
      <TableCustom<SalesOrderDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có đơn hàng"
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
