import { ACTIVE_FILTER } from "@/common/enums";
import { ActiveTag } from "@/components/crm";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import type { CatalogDto, CatalogFilterDto, PaginationDto } from "@/dto";
import { useRouter } from "@/routes/hooks";
import { Ban, CheckCircle, Edit, Eye, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import type { CatalogConfig } from "./types";

type ActionType = "deactivate" | "activate" | "delete";
const initFilter: CatalogFilterDto = {};

export default function CatalogListPage({ config }: { config: CatalogConfig }) {
  const router = useRouter();
  const { hooks, routes, noun } = config;
  const [filter, setFilter] = useState<CatalogFilterDto>(initFilter);
  const [pagination, setPagination] = useState<PaginationDto<CatalogFilterDto>>(
    {
      skip: 0,
      take: 20,
      where: initFilter,
    },
  );
  const [selected, setSelected] = useState<CatalogDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const confirmRef = useRef<ActionConfirmRef>(null);

  const { data, total, isLoading, refetch } = hooks.usePagination(pagination);
  const { onSetActive } = hooks.useSetActive();
  const { onRemove } = hooks.useRemove();

  const rows = useMemo(
    () =>
      config.sortByOrder
        ? [...data].sort((a, b) => (a.stageOrder ?? 0) - (b.stageOrder ?? 0))
        : data,
    [data, config.sortByOrder],
  );

  const handleSearch = (isReset?: boolean) => {
    setPagination((p) => ({
      ...p,
      skip: 0,
      where: isReset ? initFilter : { ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const ask = (row: CatalogDto, type: ActionType) => {
    setSelected(row);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selected || !actionType) return;
    if (actionType === "delete") await onRemove(selected.id);
    else
      await onSetActive({
        id: selected.id,
        isActive: actionType === "activate",
      });
    setSelected(null);
    setActionType(null);
    refetch();
  };

  const filterFields: FilterField[] = [
    { key: "code", label: "Mã", type: "input", placeholder: "Nhập mã", col: 6 },
    {
      key: "name",
      label: "Tên",
      type: "input",
      placeholder: "Nhập tên",
      col: 6,
    },
    ...(config.extraFilters ?? []),
    {
      key: "isActive",
      label: "Trạng thái",
      type: "select",
      placeholder: "Tất cả",
      options: ACTIVE_FILTER as any,
      col: 6,
    },
  ];

  const columns: TableColumn<CatalogDto>[] = [
    { field: "code", header: "Mã", width: 140, frozen: true },
    { field: "name", header: "Tên", width: 240 },
    ...(config.extraColumns ?? []),
    { field: "description", header: "Mô tả", width: 260 },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 140,
      align: "center",
      body: (row) => <ActiveTag isActive={row.isActive} />,
    },
  ];

  const go = (path: string, id: string) => router.push(path.replace(":id", id));
  // Danh mục do Kho vận giữ: thêm, ngừng dùng, xóa làm ở bên đó.
  const managed = data.some((r) => r.managedByWms);
  const rowActions: RowAction<CatalogDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem",
      severity: "info",
      onClick: (r) => go(routes.children.DETAIL.path, r.id),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Sửa",
      severity: "warning",
      onClick: (r) => go(routes.children.EDIT.path, r.id),
    },
    {
      key: "deactivate",
      icon: <Ban className="size-3.5" />,
      tooltip: "Ngừng sử dụng",
      severity: "danger",
      visible: (r) => r.isActive && !r.managedByWms,
      onClick: (r) => ask(r, "deactivate"),
    },
    {
      key: "activate",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Dùng lại",
      severity: "success",
      visible: (r) => !r.isActive && !r.managedByWms,
      onClick: (r) => ask(r, "activate"),
    },
    {
      key: "delete",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Xóa",
      severity: "danger",
      visible: (r) => !r.managedByWms,
      onClick: (r) => ask(r, "delete"),
    },
  ];

  const verb =
    actionType === "delete"
      ? "xóa"
      : actionType === "activate"
        ? "dùng lại"
        : "ngừng sử dụng";

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(next) => setFilter(next as CatalogFilterDto)}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />
      <TableCustom<CatalogDto>
        data={rows}
        columns={columns}
        loading={isLoading}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText={`Chưa có ${noun} nào`}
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
          leftContent: managed ? (
            <span className="text-sm text-muted-foreground">
              Danh mục do Kho vận giữ. Thêm hàng, đổi tên, ngừng dùng làm ở Kho
              vận.
            </span>
          ) : (
            <RowActions
              actions={[
                CommonActions.create(() =>
                  router.push(routes.children.ADD.path),
                ),
              ]}
              justify="start"
              gap="medium"
            />
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
      <ActionConfirm
        ref={confirmRef}
        title={`Xác nhận ${verb}`}
        message={
          actionType === "delete"
            ? `Xóa ${noun} "${selected?.name ?? ""}"? Nếu đã được sử dụng, hệ thống chỉ cho phép ngừng sử dụng.`
            : `Bạn có chắc muốn ${verb} ${noun} "${selected?.name ?? ""}"?`
        }
        confirmText={verb.charAt(0).toUpperCase() + verb.slice(1)}
        cancelText="Hủy"
        variant={actionType === "activate" ? "default" : "destructive"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
