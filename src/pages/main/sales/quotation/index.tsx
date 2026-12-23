import { ROUTES } from "@/common/constants";
import { crmOptions, QUOTATION_STATUS } from "@/common/enums";
import { CrmTag, dmy, money, percent } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import type { PaginationDto, QuotationDto, QuotationFilterDto } from "@/dto";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { quotationHooks } from "@/hooks/sales";
import { useRouter } from "@/routes/hooks";
import { Eye, ShieldCheck } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SALES.children.QUOTATION;
const init: QuotationFilterDto = {};

export default function QuotationListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<QuotationFilterDto>(init);
  const [pagination, setPagination] = useState<
    PaginationDto<QuotationFilterDto>
  >({ skip: 0, take: 20, where: init });
  const { data, total, isLoading, refetch } =
    quotationHooks.usePagination(pagination);
  const { data: employees } = useEmployeeSelectBox();
  const mine = pagination.where.awaitingMyApproval;

  const filterFields: FilterField[] = [
    {
      key: "keyword",
      label: "Tìm kiếm",
      type: "input",
      placeholder: "Mã báo giá hoặc tên khách",
      col: 8,
    },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.quotationStatus,
      col: 8,
    },
    {
      key: "ownerEmployeeId",
      label: "Phụ trách",
      type: "select",
      options: employees as any,
      col: 8,
    },
  ];

  const columns: TableColumn<QuotationDto>[] = [
    {
      field: "code",
      header: "Mã",
      width: 150,
      frozen: true,
      body: (r) => `${r.code}${r.revision > 1 ? ` (lần ${r.revision})` : ""}`,
    },
    {
      field: "customer",
      header: "Khách hàng",
      width: 240,
      body: (r) => r.customer?.name ?? "—",
    },
    {
      field: "quoteDate",
      header: "Ngày",
      width: 110,
      body: (r) => dmy(r.quoteDate),
    },
    {
      field: "validUntil",
      header: "Hiệu lực đến",
      width: 120,
      body: (r) => dmy(r.validUntil),
    },
    {
      field: "grandTotal",
      header: "Tổng tiền",
      width: 160,
      align: "right",
      body: (r) => money(r.grandTotal),
    },
    {
      field: "totalDiscountPercent",
      header: "CK",
      width: 90,
      align: "right",
      body: (r) => percent(r.totalDiscountPercent),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 160,
      body: (r) => <CrmTag items={QUOTATION_STATUS} code={r.status} />,
    },
    {
      field: "ownerEmployee",
      header: "Phụ trách",
      width: 170,
      body: (r) => r.ownerEmployee?.fullName ?? "—",
    },
  ];

  const rowActions: RowAction<QuotationDto>[] = [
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
        onFiltersChange={(n) => setFilter(n as QuotationFilterDto)}
        onSearch={() =>
          setPagination((p) => ({
            ...p,
            skip: 0,
            where: {
              ...filter,
              awaitingMyApproval: p.where.awaitingMyApproval,
            },
          }))
        }
        onClear={() => {
          setFilter(init);
          setPagination((p) => ({ ...p, skip: 0, where: init }));
        }}
      />
      <TableCustom<QuotationDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText={
          mine ? "Không có báo giá nào chờ bạn duyệt" : "Chưa có báo giá"
        }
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
                variant={mine ? "default" : "outline"}
                size="sm"
                onClick={() =>
                  setPagination((p) => ({
                    ...p,
                    skip: 0,
                    where: { ...p.where, awaitingMyApproval: !mine },
                  }))
                }
              >
                <ShieldCheck className="size-3.5" /> Chờ tôi duyệt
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
