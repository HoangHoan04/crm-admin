import {
  API,
  money,
  monthStart,
  percent,
  shortMoney,
  StatTiles,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Input } from "@/components/ui/input";
import { useGet } from "@/hooks/_api";
import dayjs from "dayjs";
import { useState } from "react";

const EP = `${API}/reports`;

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-baseline gap-2">
        <b>{title}</b>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

/** Ba cột doanh số chốt / doanh thu / tiền thu theo tháng, không cộng lẫn (QT-40). */
function MonthlyBars({ year }: { year: number }) {
  const { data } = useGet<any>(`${EP}/monthly?year=${year}`);
  const rows: any[] = data?.data ?? [];
  const max = Math.max(
    1,
    ...rows.flatMap((r) => [r.booked, r.revenue, r.collection]),
  );
  const series = [
    ["booked", "Doanh số chốt", "bg-sky-500"],
    ["revenue", "Doanh thu", "bg-emerald-600"],
    ["collection", "Tiền thu", "bg-violet-500"],
  ] as const;
  return (
    <div className="rounded-md border p-3">
      <div className="mb-2 flex gap-4 text-xs">
        {series.map(([, l, c]) => (
          <span key={l} className="flex items-center gap-1">
            <span className={`size-2.5 rounded-sm ${c}`} />
            {l}
          </span>
        ))}
      </div>
      <div className="flex h-48 items-end gap-2">
        {rows.map((r) => (
          <div
            key={r.month}
            className="flex flex-1 flex-col items-center gap-1"
            title={series.map(([k, l]) => `${l}: ${money(r[k])}`).join("\n")}
          >
            <div className="flex h-40 w-full items-end justify-center gap-0.5">
              {series.map(([k, , c]) => (
                <div
                  key={k}
                  className={`w-1/4 rounded-t ${c}`}
                  style={{ height: `${(r[k] / max) * 100}%` }}
                />
              ))}
            </div>
            <span className="text-[10px] text-muted-foreground">
              {r.month.slice(5)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportPage() {
  const [r, setR] = useState({ from: monthStart(), to: today() });
  const qs = `from=${r.from}&to=${r.to}`;
  const ov = useGet<any>(`${EP}/overview?${qs}`).data?.data;
  const fn = useGet<any>(`${EP}/funnel?${qs}`).data?.data;
  const emp = useGet<any>(`${EP}/by-employee?${qs}`).data?.data ?? [];
  const sup = useGet<any>(`${EP}/support?${qs}`).data?.data;
  const ret = useGet<any>(`${EP}/retention?${qs}`).data?.data;
  const camp = useGet<any>(`${EP}/campaigns?${qs}`).data?.data?.rows ?? [];
  const clv = useGet<any>(`${EP}/clv`).data?.data;
  const fa = useGet<any>(`${EP}/forecast-accuracy?period=${r.from.slice(0, 7)}`)
    .data?.data;
  const empCols: TableColumn<any>[] = [
    { field: "name", header: "Nhân viên", width: 180 },
    {
      field: "booked",
      header: "Doanh số chốt",
      width: 140,
      body: (x) => money(x.booked),
    },
    { field: "orders", header: "Số đơn", width: 80 },
    {
      field: "revenue",
      header: "Doanh thu",
      width: 140,
      body: (x) => money(x.revenue),
    },
    {
      field: "collection",
      header: "Tiền thu (trước thuế)",
      width: 150,
      body: (x) => money(x.collection),
    },
    {
      field: "winRate",
      header: "Tỷ lệ thắng",
      width: 110,
      body: (x) => percent(x.winRate),
    },
    { field: "cycleDays", header: "Chu kỳ bán (ngày)", width: 130 },
  ];
  const campCols: TableColumn<any>[] = [
    { field: "name", header: "Chiến dịch", width: 200 },
    { field: "sent", header: "Đã gửi", width: 80 },
    { field: "leads", header: "Tiềm năng", width: 90 },
    { field: "opportunities", header: "Cơ hội", width: 80 },
    { field: "won", header: "Thắng", width: 70 },
    {
      field: "revenue",
      header: "Doanh thu",
      width: 130,
      body: (x) => money(x.revenue),
    },
    {
      field: "actualCost",
      header: "Chi phí thực",
      width: 130,
      body: (x) => money(x.actualCost),
    },
    { field: "roi", header: "ROI", width: 80, body: (x) => percent(x.roi) },
    {
      field: "cac",
      header: "Chi phí / khách mới",
      width: 140,
      body: (x) => money(x.cac),
    },
  ];
  return (
    <BaseView>
      <div className="mb-3 flex items-center gap-2">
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
      <Section
        title="Kết quả kinh doanh"
        hint="Ba số khác nhau, không cộng lẫn"
      >
        <StatTiles
          items={[
            {
              label: "Doanh số chốt (đơn xác nhận)",
              value: shortMoney(ov?.booked?.value),
            },
            {
              label: "Doanh thu (đã giao − trả lại)",
              value: shortMoney(ov?.revenue?.value),
            },
            {
              label: "Tiền thu (trước thuế)",
              value: shortMoney(ov?.collection?.value),
            },
            {
              label: "Lãi gộp",
              value: `${shortMoney(ov?.grossMargin?.value)} · ${percent(ov?.grossMargin?.percent)}`,
            },
          ]}
        />
        <div className="text-xs text-muted-foreground">
          {ov &&
            [ov.booked, ov.revenue, ov.collection, ov.grossMargin].map(
              (x: any, i: number) => <div key={i}>• {x.formula}</div>,
            )}
          {ov?.posRevenue && (
            <div>
              • Quầy: {money(ov.posRevenue.value)} — {ov.posRevenue.formula}
            </div>
          )}
        </div>
      </Section>
      <Section title={`Theo tháng năm ${dayjs(r.from).year()}`}>
        <MonthlyBars year={dayjs(r.from).year()} />
      </Section>
      <Section title="Phễu bán hàng">
        <StatTiles
          items={[
            { label: "Tiềm năng mới", value: fn?.leads?.total ?? 0 },
            {
              label: "Tỷ lệ đủ điều kiện",
              value: percent(fn?.leads?.qualifiedRate),
            },
            {
              label: "Cơ hội thắng / tạo",
              value: `${fn?.opportunities?.won ?? 0} / ${fn?.opportunities?.created ?? 0}`,
            },
            {
              label: "Tỷ lệ thắng",
              value: percent(fn?.opportunities?.winRate),
            },
          ]}
        />
        <div className="flex flex-wrap gap-2 text-sm">
          {(fn?.pipeline ?? []).map((s: any) => (
            <span key={s.name} className="rounded border px-2 py-1">
              {s.name}: <b>{s.count}</b> · {shortMoney(s.amount)}
            </span>
          ))}
        </div>
      </Section>
      <Section title="Theo nhân viên">
        <TableCustom<any>
          data={emp}
          columns={empCols}
          stripedRows
          showGridlines
          scrollable
          emptyText="Không có dữ liệu"
        />
      </Section>
      <Section title="Chăm sóc và giữ chân">
        <StatTiles
          items={[
            { label: "Phiếu đúng hạn SLA", value: percent(sup?.onTimeRate) },
            {
              label: "Phản hồi đầu đúng hạn",
              value: percent(sup?.firstResponseOnTimeRate),
            },
            { label: "Tỷ lệ giữ chân", value: percent(ret?.retentionRate) },
            {
              label: "Giá trị vòng đời khách (CLV)",
              value: shortMoney(clv?.clv),
            },
          ]}
        />
      </Section>
      <Section
        title="Độ chính xác dự báo"
        hint="So dự báo gia quyền chụp đầu tháng với thực tế thắng"
      >
        <div className="text-sm">
          Dự báo {money(fa?.total?.forecast)} · Thực tế{" "}
          {money(fa?.total?.actual)} · Lệch {percent(fa?.total?.deviation)}
        </div>
      </Section>
      <Section title="Hiệu quả chiến dịch">
        <TableCustom<any>
          data={camp}
          columns={campCols}
          stripedRows
          showGridlines
          scrollable
          emptyText="Không có chiến dịch"
        />
      </Section>
    </BaseView>
  );
}
