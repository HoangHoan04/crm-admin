import { ROUTES } from "@/common/constants";
import { crmOptions, PRICE_LIST_STATUS } from "@/common/enums";
import { CrmTag, dmy } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { PaginationDto, PriceListDto } from "@/dto";
import { priceListHooks } from "@/hooks/sales";
import { useRouter } from "@/routes/hooks";
import { Edit, Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.PRICING.children.PRICE_LIST;
type F = { keyword?: string; status?: string };

export default function PriceListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<F>({});
  const [pagination, setPagination] = useState<PaginationDto<F>>({
    skip: 0,
    take: 20,
    where: {},
  });
  const { data, total, isLoading, refetch } =
    priceListHooks.usePagination(pagination);
  const fields: FilterField[] = [
    { key: "keyword", label: "Tìm kiếm", type: "input", col: 12 },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.priceListStatus,
      col: 12,
    },
  ];
  const columns: TableColumn<PriceListDto>[] = [
    { field: "code", header: "Mã", width: 150, frozen: true },
    { field: "name", header: "Tên bảng giá", width: 240 },
    {
      field: "scope",
      header: "Áp dụng cho",
      width: 220,
      body: (r) =>
        r.customer?.name ??
        (r.customerGroup
          ? `Loại khách: ${r.customerGroup.name}`
          : "Tất cả khách"),
    },
    {
      field: "validFrom",
      header: "Từ ngày",
      width: 110,
      body: (r) => dmy(r.validFrom),
    },
    {
      field: "validTo",
      header: "Đến ngày",
      width: 110,
      body: (r) => (r.validTo ? dmy(r.validTo) : "Không thời hạn"),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 130,
      body: (r) => <CrmTag items={PRICE_LIST_STATUS} code={r.status} />,
    },
  ];
  const actions: RowAction<PriceListDto>[] = [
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
        fields={fields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as F)}
        onSearch={() =>
          setPagination((p) => ({ ...p, skip: 0, where: filter }))
        }
        onClear={() => {
          setFilter({});
          setPagination((p) => ({ ...p, skip: 0, where: {} }));
        }}
      />
      <TableCustom<PriceListDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={actions}
        stripedRows
        showGridlines
        emptyText="Chưa có bảng giá"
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
