import { ROUTES } from "@/common/constants";
import {
  crmOptions,
  TICKET_PRIORITY,
  TICKET_STATUS,
  TICKET_TYPE,
} from "@/common/enums";
import { CrmTag, dmyhm, SlaBadge } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { CommonActions } from "@/components/layout/CommonActions";
import type { FilterField } from "@/components/layout/FilterCustom";
import FilterCustom from "@/components/layout/FilterCustom";
import { RowActions } from "@/components/layout/RowActions";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import type { PaginationDto, TicketDto, TicketFilterDto } from "@/dto";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { ticketHooks, useTicketSummary } from "@/hooks/support";
import { useRouter } from "@/routes/hooks";
import { useAuthStore } from "@/store/authStore";
import { Eye } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SUPPORT.children.TICKET;
const init: TicketFilterDto = { openOnly: true };
type Quick = "open" | "mine" | "unassigned" | "breached" | "all";

export default function TicketListPage() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user?.employeeId ?? undefined);
  const [filter, setFilter] = useState<TicketFilterDto>({});
  const [quick, setQuick] = useState<Quick>("open");
  const [pagination, setPagination] = useState<PaginationDto<TicketFilterDto>>({
    skip: 0,
    take: 20,
    where: init,
  });
  const { data, total, isLoading, refetch } =
    ticketHooks.usePagination(pagination);
  const { data: summary } = useTicketSummary();
  const { data: employees } = useEmployeeSelectBox();

  const quickWhere = (q: Quick): TicketFilterDto =>
    q === "open"
      ? { openOnly: true }
      : q === "mine"
        ? { openOnly: true, assigneeEmployeeId: me }
        : q === "unassigned"
          ? { openOnly: true, unassigned: true }
          : q === "breached"
            ? { slaState: "breached" }
            : {};
  const applyQuick = (q: Quick) => {
    setQuick(q);
    setPagination((p) => ({
      ...p,
      skip: 0,
      where: { ...quickWhere(q), ...filter },
    }));
  };

  const fields: FilterField[] = [
    {
      key: "keyword",
      label: "Tìm kiếm",
      type: "input",
      placeholder: "Mã, tiêu đề, tên khách",
      col: 6,
    },
    {
      key: "status",
      label: "Trạng thái",
      type: "select",
      options: crmOptions.ticketStatus,
      col: 6,
    },
    {
      key: "priority",
      label: "Ưu tiên",
      type: "select",
      options: crmOptions.ticketPriority,
      col: 6,
    },
    {
      key: "ticketType",
      label: "Loại",
      type: "select",
      options: crmOptions.ticketType,
      col: 6,
    },
    {
      key: "assigneeEmployeeId",
      label: "Người xử lý",
      type: "select",
      options: employees as any,
      col: 6,
    },
  ];

  const columns: TableColumn<TicketDto>[] = [
    { field: "code", header: "Mã", width: 130, frozen: true },
    { field: "subject", header: "Tiêu đề", width: 260 },
    {
      field: "customer",
      header: "Khách hàng",
      width: 200,
      body: (r) => r.customer?.name ?? "—",
    },
    {
      field: "priority",
      header: "Ưu tiên",
      width: 100,
      body: (r) => <CrmTag items={TICKET_PRIORITY} code={r.priority} />,
    },
    {
      field: "ticketType",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={TICKET_TYPE} code={r.ticketType} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 130,
      body: (r) => <CrmTag items={TICKET_STATUS} code={r.status} />,
    },
    {
      field: "firstResponse",
      header: "Phản hồi",
      width: 190,
      body: (r) => <SlaBadge info={r.sla?.firstResponse} />,
    },
    {
      field: "resolution",
      header: "Giải quyết",
      width: 200,
      body: (r) => <SlaBadge info={r.sla?.resolution} />,
    },
    {
      field: "resolutionDueAt",
      header: "Hạn giải quyết",
      width: 150,
      body: (r) => dmyhm(r.resolutionDueAt),
    },
    {
      field: "assignee",
      header: "Người xử lý",
      width: 160,
      body: (r) =>
        r.assignee?.fullName ?? (
          <span className="text-amber-600">Chưa giao</span>
        ),
    },
  ];
  const actions: RowAction<TicketDto>[] = [
    {
      key: "view",
      icon: <Eye className="size-3.5" />,
      tooltip: "Xem",
      severity: "info",
      onClick: (r) => router.push(R.children.DETAIL.path.replace(":id", r.id)),
    },
  ];
  const quickBtns: [Quick, string][] = [
    ["open", `Đang mở${summary ? ` (${summary.open})` : ""}`],
    ["mine", "Của tôi"],
    ["unassigned", `Chưa giao${summary ? ` (${summary.unassigned})` : ""}`],
    ["breached", `Quá hạn${summary ? ` (${summary.breached})` : ""}`],
    ["all", "Tất cả"],
  ];

  return (
    <BaseView>
      {summary && (
        <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ["Đang mở", summary.open],
            ["Chờ khách", summary.waiting],
            [
              "Đúng hạn 30 ngày",
              summary.onTimePercent == null ? "—" : `${summary.onTimePercent}%`,
            ],
            [
              "Hài lòng 30 ngày",
              summary.csat30 == null ? "—" : `${summary.csat30}/5`,
            ],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">{k}</div>
              <div className="text-xl font-bold">{v}</div>
            </div>
          ))}
        </div>
      )}
      <FilterCustom
        fields={fields}
        filters={filter}
        onFiltersChange={(n) => setFilter(n as TicketFilterDto)}
        onSearch={() =>
          setPagination((p) => ({
            ...p,
            skip: 0,
            where: { ...quickWhere(quick), ...filter },
          }))
        }
        onClear={() => {
          setFilter({});
          setPagination((p) => ({ ...p, skip: 0, where: quickWhere(quick) }));
        }}
      />
      <TableCustom<TicketDto>
        data={data}
        columns={columns}
        loading={isLoading}
        rowActions={actions}
        stripedRows
        showGridlines
        scrollable
        emptyText="Không có phiếu"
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
            <div className="flex flex-wrap gap-2">
              <RowActions
                actions={[
                  CommonActions.create(() => router.push(R.children.ADD.path)),
                ]}
                justify="start"
                gap="medium"
              />
              {quickBtns.map(([q, label]) => (
                <Button
                  key={q}
                  size="sm"
                  variant={quick === q ? "default" : "outline"}
                  onClick={() => applyQuick(q)}
                >
                  {label}
                </Button>
              ))}
            </div>
          ),
          showRefreshButton: true,
          onRefresh: refetch,
        }}
      />
    </BaseView>
  );
}
