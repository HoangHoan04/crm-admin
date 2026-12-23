import { RFM_SEGMENT, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  money,
  NativeSelect,
  PagedTable,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Play } from "lucide-react";
import { useState } from "react";

const EP = `${API}/rfm`;

/** Thẻ RFM của một khách, dùng trong chi tiết khách hàng. */
export function CustomerRfm({ customerId }: { customerId: string }) {
  const { data } = useGet<any>(`${EP}/customer/${customerId}`);
  const r = (data?.data ?? [])[0];
  if (!r)
    return (
      <span className="text-sm text-muted-foreground">
        Chưa phân nhóm (cần có đơn đã giao trong 12 tháng)
      </span>
    );
  return (
    <div className="text-sm">
      <CrmTag items={RFM_SEGMENT} code={r.segment} /> R{r.r} F{r.f} M{r.m} · mua
      gần nhất {r.recencyDays} ngày trước · {r.frequency} đơn ·{" "}
      {money(r.monetary)}
      {r.overdueRhythm && (
        <b className="text-red-600"> · Quá nhịp mua thường lệ</b>
      )}
    </div>
  );
}

export default function RfmPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [segment, setSegment] = useState("");
  const [rhythm, setRhythm] = useState(false);
  const q = usePaged<any>(`${EP}/customers`, {
    ...page,
    where: {
      segment: segment || undefined,
      overdueRhythm: rhythm || undefined,
    },
  });
  const { data: runs } = useGet<any>(`${EP}/runs`);
  const last = (runs?.data ?? [])[0];
  const act = useAct([[`${EP}/customers`], [`${EP}/runs`]]);
  const columns: TableColumn<any>[] = [
    {
      field: "customer",
      header: "Khách hàng",
      width: 240,
      body: (r) => `${r.customer?.code ?? ""} · ${r.customer?.name ?? ""}`,
    },
    {
      field: "segment",
      header: "Nhóm",
      width: 150,
      body: (r) => <CrmTag items={RFM_SEGMENT} code={r.segment} />,
    },
    {
      field: "rfm",
      header: "R-F-M",
      width: 90,
      body: (r) => `${r.r}-${r.f}-${r.m}`,
    },
    { field: "recencyDays", header: "Ngày từ lần mua cuối", width: 150 },
    { field: "frequency", header: "Số đơn", width: 90 },
    {
      field: "monetary",
      header: "Giá trị mua",
      width: 150,
      body: (r) => money(r.monetary),
    },
    {
      field: "avgIntervalDays",
      header: "Nhịp mua (ngày)",
      width: 130,
      body: (r) => r.avgIntervalDays ?? "—",
    },
    {
      field: "overdueRhythm",
      header: "Quá nhịp",
      width: 100,
      body: (r) => (r.overdueRhythm ? <b className="text-red-600">Có</b> : "—"),
    },
  ];
  const counts = last?.segmentCounts ?? {};
  return (
    <BaseView>
      <StatTiles
        items={Object.values(RFM_SEGMENT).map((s) => ({
          label: s.name,
          value: counts[s.code] ?? 0,
          onClick: () => setSegment(segment === s.code ? "" : s.code),
          active: segment === s.code,
        }))}
      />
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa chạy phân nhóm"
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() =>
                act.mutate({
                  method: "post",
                  url: `${EP}/run`,
                  body: { createTasks: true },
                })
              }
            >
              <Play className="size-3.5" /> Chạy phân nhóm ngay
            </Button>
            <NativeSelect
              value={segment}
              onChange={setSegment}
              options={opts(RFM_SEGMENT)}
              placeholder="Mọi nhóm"
            />
            <label className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={rhythm}
                onChange={(e) => setRhythm(e.target.checked)}
              />{" "}
              Chỉ khách quá nhịp mua
            </label>
            <span className="text-xs text-muted-foreground">
              {last
                ? `Lần chạy gần nhất ${dmy(last.asOfDate)} · ${last.customerCount} khách · ${last.tasksCreated} việc chăm sóc`
                : ""}{" "}
              · Tự chạy ngày 1 hằng tháng.
            </span>
          </div>
        }
      />
    </BaseView>
  );
}
