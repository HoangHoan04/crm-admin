import {
  API,
  dmyhm,
  EmployeeSelect,
  FormDialog,
  PagedTable,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Input } from "@/components/ui/input";
import { useGet, usePaged } from "@/hooks/_api";
import { Eye } from "lucide-react";
import { useState } from "react";

const EP = `${API}/visits`;
const PHOTO: Record<string, string> = {
  shelf: "Kệ hàng",
  display: "Trưng bày",
  competitor: "Đối thủ",
  receipt: "Chứng từ",
  other: "Khác",
};
const mins = (a?: string, b?: string) =>
  a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 60000) : null;

function VisitDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const v = data?.data;
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={v ? `${v.customer?.name} · ${v.visitDate}` : "Viếng thăm"}
    >
      {v && (
        <>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              Nhân viên: <b>{v.employee?.fullName}</b>
            </div>
            <div>{v.planned ? "Đúng lịch tuyến" : "Ngoài lịch"}</div>
            <div>
              Check-in: {dmyhm(v.checkInAt)}{" "}
              <span className="text-muted-foreground">
                (giờ máy {dmyhm(v.checkInDeviceAt)})
              </span>
            </div>
            <div>
              Check-out: {dmyhm(v.checkOutAt)}{" "}
              <span className="text-muted-foreground">
                (giờ máy {dmyhm(v.checkOutDeviceAt)})
              </span>
            </div>
            <div>
              Cách điểm bán:{" "}
              <b className={v.abnormal ? "text-red-600" : ""}>
                {v.distanceMeters ?? "—"} m{v.abnormal ? " · bất thường" : ""}
              </b>
            </div>
            <div>
              Thời gian ở: {mins(v.checkInAt, v.checkOutAt) ?? "—"} phút
            </div>
          </div>
          {v.note && <div className="text-sm">Ghi nhận: {v.note}</div>}
          {v.stockNote && (
            <div className="text-sm">Tồn kho điểm bán: {v.stockNote}</div>
          )}
          {v.competitorNote && (
            <div className="text-sm">Đối thủ: {v.competitorNote}</div>
          )}
          <div className="grid grid-cols-4 gap-2">
            {(v.photos ?? []).map((p: any, i: number) => (
              <a
                key={i}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                className="text-center text-xs"
              >
                <img
                  src={p.url}
                  alt={PHOTO[p.category] ?? p.category}
                  className="h-28 w-full rounded border object-cover"
                />
                {PHOTO[p.category] ?? p.category}
              </a>
            ))}
          </div>
          {v.orders?.length > 0 && (
            <div className="text-sm">
              Đơn trong lúc ghé: {v.orders.map((o: any) => o.code).join(", ")}
            </div>
          )}
        </>
      )}
    </FormDialog>
  );
}

type Quick = "all" | "abnormal";
export default function VisitPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("all");
  const [emp, setEmp] = useState("");
  const [r, setR] = useState({ from: "", to: "" });
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      abnormal: quick === "abnormal" || undefined,
      employeeId: emp || undefined,
      from: r.from || undefined,
      to: r.to || undefined,
    },
  });
  const [view, setView] = useState<string | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "visitDate", header: "Ngày", width: 110 },
    {
      field: "employee",
      header: "Nhân viên",
      width: 160,
      body: (x) => x.employee?.fullName,
    },
    {
      field: "customer",
      header: "Điểm bán",
      width: 220,
      body: (x) => x.customer?.name,
    },
    {
      field: "checkInAt",
      header: "Check-in",
      width: 140,
      body: (x) => dmyhm(x.checkInAt),
    },
    {
      field: "checkOutAt",
      header: "Check-out",
      width: 140,
      body: (x) =>
        x.checkOutAt ? (
          dmyhm(x.checkOutAt)
        ) : (
          <span className="text-amber-600">Chưa check-out</span>
        ),
    },
    {
      field: "distanceMeters",
      header: "Cách điểm bán",
      width: 120,
      body: (x) =>
        x.distanceMeters === null || x.distanceMeters === undefined ? (
          "—"
        ) : (
          <span className={x.abnormal ? "font-semibold text-red-600" : ""}>
            {x.distanceMeters} m
          </span>
        ),
    },
    {
      field: "planned",
      header: "Theo lịch",
      width: 100,
      body: (x) => (x.planned ? "Có" : "Ngoài lịch"),
    },
    {
      field: "photos",
      header: "Ảnh",
      width: 70,
      body: (x) => (x.photos ?? []).length,
    },
    { field: "note", header: "Ghi nhận", width: 240 },
  ];
  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (x) => setView(x.id),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <QuickFilters
              items={[
                ["all", "Tất cả"],
                ["abnormal", "Bất thường vị trí"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <div className="w-56">
              <EmployeeSelect
                value={emp}
                onChange={setEmp}
                placeholder="Mọi nhân viên"
              />
            </div>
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
        }
      />
      {view && <VisitDetail id={view} onClose={() => setView(null)} />}
    </BaseView>
  );
}
