import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { getEnumName, getEnumOptions } from "@/common/helpers";
import type { ActionConfirmRef } from "@/components/layout/ActionConfirm";
import { ActionConfirm } from "@/components/layout/ActionConfirm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { StatusTag } from "@/components/ui/status-tag";
import type { EmployeeDto, FilterEmployeeDto, PaginationDto } from "@/dto";
import {
  useActivateEmployee,
  useDeactivateEmployee,
  usePaginationEmployee,
} from "@/hooks/employee";
import { useRoleSelectBox } from "@/hooks/role";
import { useRouter } from "@/routes/hooks";
import {
  CheckCircle,
  Edit,
  Download,
  Eye,
  Trash2,
  UserCog,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { downloadFile } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { useAct } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { HandoverDialog } from "./HandoverDialog";

const initFilter: FilterEmployeeDto = {};
type ActionType = "delete" | "restore";
const empRoutes = ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER;

export default function EmployeeListPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterEmployeeDto>(initFilter);
  const [pagination, setPagination] = useState<
    PaginationDto<FilterEmployeeDto>
  >({ skip: 0, take: 10, where: initFilter });
  const [selectedRows, setSelectedRows] = useState<EmployeeDto[]>([]);
  const [selected, setSelected] = useState<EmployeeDto | null>(null);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [handover, setHandover] = useState<EmployeeDto | null>(null);
  const exporter = useAct([], (r) => downloadFile(r?.data ?? r));
  const confirmRef = useRef<ActionConfirmRef>(null);

  const { data, isLoading, refetch, total } = usePaginationEmployee(pagination);
  const { data: roles } = useRoleSelectBox();
  const { onDeactivate } = useDeactivateEmployee();
  const { onActivate } = useActivateEmployee();

  const handleSearch = (isReset?: boolean) => {
    setPagination((prev) => ({
      ...prev,
      skip: 0,
      where: isReset ? initFilter : { ...prev.where, ...filter },
    }));
    if (isReset) setFilter(initFilter);
  };

  const askConfirm = (record: EmployeeDto, type: ActionType) => {
    setSelected(record);
    setActionType(type);
    confirmRef.current?.show();
  };

  const handleConfirm = async () => {
    if (!selected || !actionType) return;
    if (actionType === "delete") await onDeactivate(selected.id);
    else await onActivate(selected.id);
    await refetch();
    setSelected(null);
    setActionType(null);
  };

  const filterFields: FilterField[] = useMemo(
    () => [
      {
        key: "code",
        label: "Mã nhân viên",
        type: "input",
        placeholder: "Nhập mã",
        col: 6,
      },
      {
        key: "name",
        label: "Họ tên",
        type: "input",
        placeholder: "Nhập họ tên",
        col: 6,
      },
      {
        key: "phone",
        label: "SĐT",
        type: "input",
        placeholder: "Nhập SĐT",
        col: 6,
      },
      {
        key: "roleId",
        label: "Vai trò",
        type: "select",
        placeholder: "Chọn vai trò",
        options: roles.map((item) => ({
          label: item.label || item.name,
          value: item.id || item.value,
        })),
        col: 6,
      },
      {
        key: "gender",
        label: "Giới tính",
        type: "select",
        placeholder: "Chọn giới tính",
        options: getEnumOptions(enumData.GENDER).map((item) => ({
          label: item.name,
          value: item.value,
        })),
        col: 6,
      },
      {
        key: "isDeleted",
        label: "Trạng thái",
        type: "select",
        placeholder: "Chọn trạng thái",
        options: Object.values(enumData.STATUS_FILTER).map((item) => ({
          label: item.name,
          value: item.value,
        })),
        col: 6,
      },
    ],
    [roles],
  );

  const columns: TableColumn<EmployeeDto>[] = [
    {
      field: "code",
      header: "Mã nhân viên",
      width: 130,
      sortable: true,
      frozen: true,
    },
    { field: "fullName", header: "Họ tên", width: 200, sortable: true },
    {
      field: "gender",
      header: "Giới tính",
      width: 120,
      body: (row) =>
        getEnumName(enumData.GENDER, row.gender) || row.gender || "—",
    },
    { field: "phone", header: "Số điện thoại", width: 140 },
    { field: "email", header: "Email", width: 200 },
    {
      field: "roles",
      header: "Vai trò",
      width: 200,
      body: (row) =>
        row.roles
          ?.map((role) => role.name)
          .filter(Boolean)
          .join(", ") || "—",
    },
    {
      field: "isDeleted",
      header: "Trạng thái",
      width: 150,
      align: "center",
      body: (row) => (
        <StatusTag
          severity={row.isDeleted ? "danger" : "success"}
          value={
            row.isDeleted
              ? enumData.STATUS_FILTER.INACTIVE.name
              : enumData.STATUS_FILTER.ACTIVE.name
          }
        />
      ),
    },
  ];

  const rowActions: RowAction<EmployeeDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem chi tiết",
      severity: "info",
      onClick: (record) =>
        router.push(
          empRoutes.children.DETAIL_EMPLOYEE.path.replace(":id", record.id),
        ),
    },
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Chỉnh sửa",
      severity: "warning",
      onClick: (record) =>
        router.push(
          empRoutes.children.EDIT_EMPLOYEE.path.replace(":id", record.id),
        ),
    },
    {
      key: "handover",
      icon: <UserCog className="size-3.5" />,
      tooltip: "Bàn giao việc",
      severity: "help",
      visible: (record) => !record.isDeleted,
      onClick: (record) => setHandover(record),
    },
    {
      key: "delete",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Ngưng hoạt động",
      severity: "danger",
      visible: (record) => !record.isDeleted,
      onClick: (record) => askConfirm(record, "delete"),
    },
    {
      key: "restore",
      icon: <CheckCircle className="size-3.5" />,
      tooltip: "Kích hoạt",
      severity: "success",
      visible: (record) => !!record.isDeleted,
      onClick: (record) => askConfirm(record, "restore"),
    },
  ];

  return (
    <BaseView>
      <FilterCustom
        fields={filterFields}
        filters={filter}
        onFiltersChange={(next) => setFilter(next as FilterEmployeeDto)}
        onSearch={() => handleSearch(false)}
        onClear={() => handleSearch(true)}
      />
      <TableCustom<EmployeeDto>
        data={data || []}
        columns={columns}
        loading={isLoading}
        enableSelection
        selectedRows={selectedRows}
        onSelectionChange={setSelectedRows}
        rowActions={rowActions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Không tìm thấy nhân viên nào"
        pagination={{
          current: Math.floor(pagination.skip / pagination.take) + 1,
          pageSize: pagination.take,
          total: total || 0,
          showTotal: true,
        }}
        onPageChange={(page, pageSize) =>
          setPagination((prev) => ({
            ...prev,
            skip: (page - 1) * pageSize,
            take: pageSize,
          }))
        }
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex items-center gap-2">
              <RowActions
                actions={[
                  CommonActions.create(() =>
                    router.push(empRoutes.children.ADD_EMPLOYEE.path),
                  ),
                ]}
                justify="start"
                gap="medium"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  exporter.mutate({
                    method: "post",
                    url: API_ENDPOINTS.EMPLOYEE.EXPORT_EXCEL,
                  })
                }
              >
                <Download className="size-3.5" /> Xuất Excel
              </Button>
            </div>
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
      {handover && (
        <HandoverDialog employee={handover} onClose={() => setHandover(null)} />
      )}
      <ActionConfirm
        ref={confirmRef}
        title={
          actionType === "delete"
            ? "Xác nhận ngưng hoạt động"
            : "Xác nhận kích hoạt"
        }
        message={`Bạn có chắc chắn muốn ${actionType === "delete" ? "ngưng hoạt động" : "kích hoạt lại"} nhân viên "${selected?.fullName || ""}" không?`}
        confirmText={actionType === "delete" ? "Ngưng hoạt động" : "Kích hoạt"}
        cancelText="Hủy"
        variant={actionType === "delete" ? "destructive" : "default"}
        onConfirm={handleConfirm}
      />
    </BaseView>
  );
}
