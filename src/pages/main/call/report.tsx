import { monthStart, percent, StatTiles, today } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Input } from "@/components/ui/input";
import { useGet } from "@/hooks/_api";
import { useState } from "react";
import { CALLS } from "./_shared";

const mmss = (s?: number | null) =>
  s == null ? "—" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function CallReportPage() {
  const [r, setR] = useState({ from: monthStart(), to: today() });
  const { data, isLoading } = useGet<any>(
    `${CALLS}/report?from=${r.from}&to=${r.to}`,
  );
  const d = data?.data;
  const t = d?.total ?? {};
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Nhân viên", width: 200 },
    { field: "inbound", header: "Gọi đến", width: 90 },
    {
      field: "missRate",
      header: "Tỷ lệ nhỡ",
      width: 110,
      body: (x) => percent(x.missRate),
    },
    {
      field: "serviceLevel",
      header: "Nghe đúng hạn",
      width: 130,
      body: (x) => percent(x.serviceLevel),
    },
    {
      field: "avgHandleSeconds",
      header: "Xử lý bình quân",
      width: 130,
      body: (x) => mmss(x.avgHandleSeconds),
    },
    {
      field: "firstCallResolution",
      header: "Xong ngay lần đầu",
      width: 150,
      body: (x) => percent(x.firstCallResolution),
    },
    { field: "outbound", header: "Gọi đi", width: 90 },
    {
      field: "contactRate",
      header: "Tỷ lệ gặp",
      width: 110,
      body: (x) => percent(x.contactRate),
    },
  ];
  return (
    <BaseView>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <Input
          type="date"
          aria-label="Từ ngày"
          className="h-8 w-40"
          value={r.from}
          onChange={(e) => setR({ ...r, from: e.target.value })}
        />
        <span>đến</span>
        <Input
          type="date"
          aria-label="Đến ngày"
          className="h-8 w-40"
          value={r.to}
          onChange={(e) => setR({ ...r, to: e.target.value })}
        />
      </div>
      <StatTiles
        items={[
          { label: "Cuộc gọi đến", value: t.inbound ?? 0 },
          {
            label: "Tỷ lệ nhỡ",
            value: percent(t.missRate),
            tone: t.missRate > 5 ? "text-red-600" : "",
          },
          {
            label: `Nghe trong ${d?.answerThresholdSeconds ?? 20} giây`,
            value: percent(t.serviceLevel),
          },
          { label: "Xử lý bình quân", value: mmss(t.avgHandleSeconds) },
          { label: "Xong ngay lần đầu", value: percent(t.firstCallResolution) },
          { label: "Cuộc gọi đi", value: t.outbound ?? 0 },
          { label: "Tỷ lệ gặp", value: percent(t.contactRate) },
        ]}
      />
      <TableCustom<any>
        data={d?.agents ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có cuộc gọi trong khoảng này"
      />
    </BaseView>
  );
}
