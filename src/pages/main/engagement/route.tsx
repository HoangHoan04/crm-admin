import { ROUTE_WEEKDAYS } from "@/common/enums";
import {
  API,
  ActiveTag,
  EmployeeSelect,
  Field,
  FormDialog,
  monthStart,
  money,
  NativeSelect,
  StatTiles,
  SubjectPicker,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { ArrowDown, ArrowUp, Pencil, Plus, Power, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/routes`;

const hm = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.round(m) % 60).padStart(2, "0")}`;

/** Gợi ý thứ tự ghé ngắn hơn, có tính giờ mở cửa (K-17). */
function Suggest({
  stops,
  onApply,
}: {
  stops: { id: string; name: string }[];
  onApply: (s: { id: string; name: string }[]) => void;
}) {
  const [o, setO] = useState({ startAt: "08:00", stayMinutes: "15" });
  const [r, setR] = useState<any>(null);
  const act = useAct([], (res) => setR(res.data), true);
  const name = (id: string) => stops.find((s) => s.id === id)?.name;
  const known =
    r && r.customerIds.length === stops.length && r.customerIds.every(name);
  return (
    <div className="flex flex-col gap-2 rounded-md border p-3 text-sm">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Giờ xuất phát">
          <Input
            type="time"
            className="w-32"
            value={o.startAt}
            onChange={(e) => setO({ ...o, startAt: e.target.value })}
          />
        </Field>
        <Field label="Phút ở mỗi điểm">
          <Input
            type="number"
            min={0}
            max={240}
            className="w-28"
            value={o.stayMinutes}
            onChange={(e) => setO({ ...o, stayMinutes: e.target.value })}
          />
        </Field>
        <Button
          size="sm"
          variant="outline"
          disabled={act.isLoading}
          onClick={() =>
            void act
              .mutate({
                method: "post",
                url: `${EP}/plan`,
                body: {
                  customerIds: stops.map((s) => s.id),
                  startAt: o.startAt || undefined,
                  stayMinutes: Number(o.stayMinutes) || 0,
                },
              })
              .catch(() => undefined)
          }
        >
          Gợi ý thứ tự ngắn hơn
        </Button>
      </div>
      {known && (
        <>
          <p>
            Thứ tự hiện tại khoảng <b>{r.before.km} km</b>, gợi ý khoảng{" "}
            <b>{r.after.km} km</b>. Ước tính theo đường chim bay nhân 1,3.
          </p>
          <ol className="list-decimal pl-5">
            {r.after.stops.map((s: any) => (
              <li key={s.id}>
                {hm(s.arrive)} {name(s.id)}
                {s.wait > 0 && (
                  <span className="text-amber-700">
                    {" "}
                    (chờ mở cửa {s.wait} phút)
                  </span>
                )}
                {s.late > 0 && (
                  <span className="text-red-600"> (tới sau giờ đóng cửa)</span>
                )}
              </li>
            ))}
          </ol>
          {r.missing.length > 0 && (
            <p className="text-amber-700">
              Chưa có vị trí, để cuối tuyến:{" "}
              {r.missing.map((m: any) => m.name).join(", ")}
            </p>
          )}
          <div>
            <Button
              size="sm"
              onClick={() => {
                onApply(
                  r.customerIds.map((id: string) =>
                    stops.find((s) => s.id === id)!,
                  ),
                );
                setR(null);
              }}
            >
              Dùng thứ tự này
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function RouteDialog({ route, onClose }: { route?: any; onClose: () => void }) {
  const { data } = useGet<any>(route ? `${EP}/${route.id}` : null);
  const detail = data?.data;
  const [f, setF] = useState<any>(null);
  const cur =
    f ??
    (route
      ? detail && {
          name: detail.name,
          employeeId: detail.employeeId,
          weekdays: detail.weekdays ?? [],
          frequency: detail.frequency,
          anchorDate: detail.anchorDate ?? "",
          radiusMeters: String(detail.radiusMeters ?? 200),
          stops: [...(detail.stops ?? [])]
            .filter((s: any) => !s.isDeleted)
            .sort((a: any, b: any) => a.sequence - b.sequence)
            .map((s: any) => ({
              id: s.customerId,
              name: `${s.customer?.code} · ${s.customer?.name}`,
            })),
        }
      : {
          name: "",
          employeeId: "",
          weekdays: [1, 3, 5],
          frequency: "weekly",
          anchorDate: "",
          radiusMeters: "200",
          stops: [],
        });
  const set = (p: any) => setF({ ...cur, ...p });
  const [pick, setPick] = useState<{ id: string; name: string } | null>(null);
  const act = useAct([[EP]]);
  if (!cur) return null;
  const move = (i: number, d: number) => {
    const s = [...cur.stops];
    [s[i], s[i + d]] = [s[i + d], s[i]];
    set({ stops: s });
  };
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={route ? `Sửa tuyến ${route.code}` : "Tạo tuyến"}
      description="Điểm bán ghé theo thứ tự. Check-in xa hơn bán kính được đánh dấu bất thường, không chặn."
      disabled={
        !cur.name ||
        !cur.employeeId ||
        !cur.weekdays.length ||
        !cur.stops.length
      }
      onSubmit={() =>
        act.mutate({
          method: route ? "patch" : "post",
          url: route ? `${EP}/${route.id}` : EP,
          body: {
            name: cur.name,
            employeeId: cur.employeeId,
            weekdays: cur.weekdays,
            frequency: cur.frequency,
            anchorDate:
              cur.frequency === "biweekly"
                ? cur.anchorDate || today()
                : undefined,
            radiusMeters: Number(cur.radiusMeters) || undefined,
            customerIds: cur.stops.map((s: any) => s.id),
          },
        })
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tên tuyến" required>
          <Input
            value={cur.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Nhân viên" required>
          <EmployeeSelect
            value={cur.employeeId}
            onChange={(v) => set({ employeeId: v })}
          />
        </Field>
      </div>
      <Field label="Ngày đi trong tuần" required>
        <div className="flex gap-1">
          {ROUTE_WEEKDAYS.map(([d, l]) => (
            <Button
              key={d}
              size="sm"
              variant={cur.weekdays.includes(d) ? "default" : "outline"}
              onClick={() =>
                set({
                  weekdays: cur.weekdays.includes(d)
                    ? cur.weekdays.filter((x: number) => x !== d)
                    : [...cur.weekdays, d].sort(),
                })
              }
            >
              {l}
            </Button>
          ))}
        </div>
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Tần suất">
          <NativeSelect
            value={cur.frequency}
            onChange={(v) => set({ frequency: v || "weekly" })}
            options={[
              { value: "weekly", label: "Hằng tuần" },
              { value: "biweekly", label: "2 tuần một lần" },
            ]}
            placeholder="Hằng tuần"
          />
        </Field>
        {cur.frequency === "biweekly" && (
          <Field label="Tuần bắt đầu">
            <Input
              type="date"
              value={cur.anchorDate}
              onChange={(e) => set({ anchorDate: e.target.value })}
            />
          </Field>
        )}
        <Field label="Bán kính check-in (m)">
          <Input
            type="number"
            value={cur.radiusMeters}
            onChange={(e) => set({ radiusMeters: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Thêm điểm bán">
        <div className="flex gap-2">
          <div className="flex-1">
            <SubjectPicker type="customer" value={pick} onChange={setPick} />
          </div>
          <Button
            disabled={!pick || cur.stops.some((s: any) => s.id === pick?.id)}
            onClick={() => {
              set({ stops: [...cur.stops, pick] });
              setPick(null);
            }}
          >
            Thêm
          </Button>
        </div>
      </Field>
      {cur.stops.length > 1 && (
        <Suggest stops={cur.stops} onApply={(stops) => set({ stops })} />
      )}
      <div className="rounded-md border text-sm">
        {cur.stops.map((s: any, i: number) => (
          <div
            key={s.id}
            className="flex items-center justify-between border-b px-3 py-1 last:border-0"
          >
            <span>
              {i + 1}. {s.name}
            </span>
            <span className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUp className="size-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={i === cur.stops.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown className="size-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() =>
                  set({ stops: cur.stops.filter((x: any) => x.id !== s.id) })
                }
              >
                <Trash2 className="size-3.5" />
              </Button>
            </span>
          </div>
        ))}
        {!cur.stops.length && (
          <div className="px-3 py-2 text-muted-foreground">
            Chưa có điểm bán
          </div>
        )}
      </div>
    </FormDialog>
  );
}

function Kpis() {
  const [r, setR] = useState({ from: monthStart(), to: today() });
  const { data } = useGet<any>(`${EP}/kpis?from=${r.from}&to=${r.to}`);
  const rows: any[] = data?.data ?? [];
  const pct = (v: any) => (v === null || v === undefined ? "—" : `${v}%`);
  const columns: TableColumn<any>[] = [
    { field: "employeeName", header: "Nhân viên", width: 180 },
    { field: "plannedStops", header: "Điểm theo lịch", width: 120 },
    { field: "plannedVisited", header: "Đã ghé đúng lịch", width: 130 },
    {
      field: "onRouteRate",
      header: "Tỷ lệ đúng tuyến",
      width: 130,
      body: (x) => pct(x.onRouteRate),
    },
    { field: "visits", header: "Lượt ghé", width: 100 },
    {
      field: "abnormal",
      header: "Bất thường vị trí",
      width: 130,
      body: (x) =>
        x.abnormal ? <b className="text-red-600">{x.abnormal}</b> : 0,
    },
    {
      field: "orderRate",
      header: "Tỷ lệ ghé có đơn",
      width: 130,
      body: (x) => pct(x.orderRate),
    },
    {
      field: "orderValue",
      header: "Giá trị đơn",
      width: 140,
      body: (x) => money(x.orderValue),
    },
    {
      field: "avgOrderValue",
      header: "Đơn trung bình",
      width: 140,
      body: (x) => money(x.avgOrderValue),
    },
  ];
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center gap-2 text-sm">
        <b>Chỉ số đi tuyến</b>
        <Input
          type="date"
          className="h-8 w-40"
          value={r.from}
          onChange={(e) => setR({ ...r, from: e.target.value })}
        />
        <Input
          type="date"
          className="h-8 w-40"
          value={r.to}
          onChange={(e) => setR({ ...r, to: e.target.value })}
        />
      </div>
      <TableCustom<any>
        data={rows}
        columns={columns}
        stripedRows
        showGridlines
        scrollable
        emptyText="Không có dữ liệu"
      />
    </div>
  );
}

export default function RoutePage() {
  const { data, isLoading } = useGet<any>(EP);
  const rows: any[] = data?.data ?? [];
  const [edit, setEdit] = useState<any>(undefined);
  const act = useAct([[EP]]);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Tên tuyến", width: 200 },
    {
      field: "employee",
      header: "Nhân viên",
      width: 180,
      body: (r) => r.employee?.fullName,
    },
    {
      field: "weekdays",
      header: "Ngày đi",
      width: 180,
      body: (r) =>
        (r.weekdays ?? [])
          .map((d: number) => ROUTE_WEEKDAYS.find((w) => w[0] === d)?.[1])
          .join(", "),
    },
    {
      field: "frequency",
      header: "Tần suất",
      width: 120,
      body: (r) => (r.frequency === "biweekly" ? "2 tuần/lần" : "Hằng tuần"),
    },
    { field: "stopCount", header: "Số điểm", width: 90 },
    {
      field: "radiusMeters",
      header: "Bán kính",
      width: 90,
      body: (r) => `${r.radiusMeters} m`,
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 110,
      body: (r) => <ActiveTag isActive={r.isActive} />,
    },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          { label: "Số tuyến", value: rows.length },
          {
            label: "Tổng điểm bán",
            value: rows.reduce((s, r) => s + (r.stopCount ?? 0), 0),
          },
        ]}
      />
      <TableCustom<any>
        data={rows}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có tuyến"
        rowActions={[
          {
            key: "e",
            icon: <Pencil className="size-3.5" />,
            tooltip: "Sửa",
            severity: "info",
            onClick: (r) => setEdit(r),
          },
          {
            key: "p",
            icon: <Power className="size-3.5" />,
            tooltip: "Bật/tắt",
            severity: "warning",
            onClick: (r) =>
              act.mutate({
                method: "put",
                url: `${EP}/${r.isActive ? "deactivate" : "activate"}/${r.id}`,
              }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button size="sm" onClick={() => setEdit(null)}>
              <Plus className="size-3.5" /> Tạo tuyến
            </Button>
          ),
        }}
      />
      <Kpis />
      {edit !== undefined && (
        <RouteDialog
          route={edit ?? undefined}
          onClose={() => setEdit(undefined)}
        />
      )}
    </BaseView>
  );
}
