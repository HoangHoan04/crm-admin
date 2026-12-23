import { TARGET_METRIC, opts } from "@/common/enums";
import {
  API,
  EmployeeSelect,
  FormDialog,
  money,
  NativeSelect,
  thisMonth,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/sales-targets`;

function TargetDialog({
  period,
  metric,
  onClose,
}: {
  period: string;
  metric: string;
  onClose: () => void;
}) {
  const { data } = useGet<any>(`${API}/sales-teams`);
  const teams: any[] = data?.data ?? [];
  const [items, setItems] = useState<
    {
      level: string;
      teamId?: string;
      employeeId?: string;
      targetAmount: string;
    }[]
  >([{ level: "company", targetAmount: "" }]);
  const act = useAct([[`${EP}/progress?period=${period}&metric=${metric}`]]);
  const upd = (i: number, p: any) =>
    setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={`Giao chỉ tiêu ${TARGET_METRIC[metric]?.name.toLowerCase()} kỳ ${period}`}
      description="Giao lại cùng cấp sẽ thay chỉ tiêu cũ của kỳ đó."
      disabled={!items.some((x) => Number(x.targetAmount) > 0)}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: {
            period,
            metric,
            items: items
              .filter((x) => Number(x.targetAmount) > 0)
              .map((x) => ({ ...x, targetAmount: Number(x.targetAmount) })),
          },
        })
      }
    >
      {items.map((x, i) => (
        <div
          key={i}
          className="grid grid-cols-[150px_1fr_180px_auto] items-center gap-2"
        >
          <NativeSelect
            value={x.level}
            onChange={(v) =>
              upd(i, {
                level: v || "company",
                teamId: undefined,
                employeeId: undefined,
              })
            }
            options={[
              { value: "company", label: "Công ty" },
              { value: "team", label: "Nhóm" },
              { value: "employee", label: "Nhân viên" },
            ]}
            placeholder="Công ty"
          />
          {x.level === "team" ? (
            <NativeSelect
              value={x.teamId}
              onChange={(v) => upd(i, { teamId: v })}
              options={teams.map((t) => ({ value: t.id, label: t.name }))}
              placeholder="Chọn nhóm"
            />
          ) : x.level === "employee" ? (
            <EmployeeSelect
              value={x.employeeId}
              onChange={(v) => upd(i, { employeeId: v })}
            />
          ) : (
            <span className="text-sm text-muted-foreground">Toàn công ty</span>
          )}
          <Input
            type="number"
            placeholder="Chỉ tiêu"
            value={x.targetAmount}
            onChange={(e) => upd(i, { targetAmount: e.target.value })}
          />
          <Button
            size="icon"
            variant="ghost"
            onClick={() => setItems(items.filter((_, j) => j !== i))}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          setItems([...items, { level: "employee", targetAmount: "" }])
        }
      >
        Thêm dòng
      </Button>
    </FormDialog>
  );
}

export default function TargetPage() {
  const [period, setPeriod] = useState(thisMonth());
  const [metric, setMetric] = useState("revenue");
  const url = `${EP}/progress?period=${period}&metric=${metric}`;
  const { data, isLoading } = useGet<any>(url);
  const d = data?.data;
  const [open, setOpen] = useState(false);
  const act = useAct([[url]]);
  const columns: TableColumn<any>[] = [
    {
      field: "level",
      header: "Cấp",
      width: 110,
      body: (r) =>
        ({ company: "Công ty", team: "Nhóm", employee: "Nhân viên" })[
          r.level as string
        ],
    },
    { field: "name", header: "Tên", width: 200 },
    {
      field: "target",
      header: "Chỉ tiêu",
      width: 150,
      body: (r) => money(r.target),
    },
    {
      field: "actual",
      header: "Thực hiện",
      width: 150,
      body: (r) => money(r.actual),
    },
    {
      field: "achievedPercent",
      header: "Đạt",
      width: 220,
      body: (r) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-28 overflow-hidden rounded bg-muted">
            <div
              className={`h-full ${r.onTrack ? "bg-green-600" : "bg-amber-500"}`}
              style={{ width: `${Math.min(100, r.achievedPercent ?? 0)}%` }}
            />
          </div>
          <span>{r.achievedPercent ?? 0}%</span>
        </div>
      ),
    },
    {
      field: "timePercent",
      header: "Thời gian đã qua",
      width: 130,
      body: (r) => `${r.timePercent ?? 0}%`,
    },
    {
      field: "onTrack",
      header: "Tiến độ",
      width: 110,
      body: (r) =>
        r.onTrack ? (
          <span className="text-green-700">Đúng tiến độ</span>
        ) : (
          <span className="font-semibold text-amber-600">Chậm</span>
        ),
    },
  ];
  return (
    <BaseView>
      <TableCustom<any>
        data={d?.rows ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa giao chỉ tiêu cho kỳ này"
        rowActions={[
          {
            key: "d",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa chỉ tiêu",
            severity: "danger",
            onClick: (r) =>
              confirm("Xóa chỉ tiêu này?") &&
              act.mutate({ method: "delete", url: `${EP}/${r.id}` }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => setOpen(true)}>
                <Plus className="size-3.5" /> Giao chỉ tiêu
              </Button>
              <Input
                type="month"
                className="h-8 w-40"
                value={period}
                onChange={(e) => setPeriod(e.target.value || thisMonth())}
              />
              <NativeSelect
                value={metric}
                onChange={(v) => setMetric(v || "revenue")}
                options={opts(TARGET_METRIC)}
                placeholder="Doanh thu"
              />
              <span className="text-xs text-muted-foreground">
                Doanh số chốt, doanh thu và tiền thu tính riêng, không cộng lẫn.
              </span>
            </div>
          ),
        }}
      />
      {open && (
        <TargetDialog
          period={period}
          metric={metric}
          onClose={() => setOpen(false)}
        />
      )}
    </BaseView>
  );
}
