import { money, shortMoney } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { useForecast } from "@/hooks/opportunity";
import dayjs from "@/lib/dayjs";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

/** NV-04 / QT-09: dự báo doanh số theo tháng dự kiến chốt. */
export default function ForecastPage() {
  const [from, setFrom] = useState(
    dayjs().startOf("quarter").format("YYYY-MM-DD"),
  );
  const [to, setTo] = useState(
    dayjs().endOf("quarter").add(3, "month").format("YYYY-MM-DD"),
  );
  const [owner, setOwner] = useState("");
  const { data: employees } = useEmployeeSelectBox();
  const { data, isLoading } = useForecast(from, to, owner);
  const t = data?.total;

  const tiles = [
    { label: "Đã thắng", value: t?.won, tone: "text-emerald-600" },
    { label: "Cam kết", value: t?.commit, tone: "text-sky-600" },
    { label: "Khả năng cao", value: t?.bestCase, tone: "text-indigo-600" },
    { label: "Gia quyền", value: t?.weighted, tone: "text-foreground" },
    {
      label: "Tổng pipeline",
      value: t?.pipeline,
      tone: "text-muted-foreground",
    },
  ];

  return (
    <BaseView isLoading={isLoading && !data}>
      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4 p-4">
            <div className="flex flex-col gap-1">
              <Label>Từ ngày</Label>
              <Input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label>Đến ngày</Label>
              <Input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <Label>Nhân viên</Label>
              <select
                className="h-9 rounded-md border border-input bg-transparent px-2.5 text-sm"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              >
                <option value="">Tất cả</option>
                {(employees as any[]).map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {tiles.map((x) => (
            <Card key={x.label}>
              <CardContent className="p-4">
                <div className="text-xs text-muted-foreground">{x.label}</div>
                <div className={`mt-1 text-xl font-bold ${x.tone}`}>
                  {shortMoney(x.value)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Theo tháng dự kiến chốt</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.months ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => shortMoney(v)} width={70} />
                <Tooltip formatter={(v) => money(Number(v))} />
                <Legend />
                <Bar dataKey="won" name="Đã thắng" stackId="a" fill="#10b981" />
                <Bar
                  dataKey="weighted"
                  name="Gia quyền (đang mở)"
                  stackId="a"
                  fill="#6366f1"
                />
                <Bar dataKey="pipeline" name="Pipeline" fill="#cbd5e1" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-xs text-muted-foreground">
                <tr>
                  {[
                    "Tháng",
                    "Số cơ hội",
                    "Pipeline",
                    "Gia quyền",
                    "Cam kết",
                    "Khả năng cao",
                    "Đã thắng",
                  ].map((h) => (
                    <th key={h} className="px-4 py-2">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...(data?.months ?? []), ...(t ? [t] : [])].map((m) => (
                  <tr
                    key={m.month}
                    className={`border-t ${m.month === "total" ? "font-semibold" : ""}`}
                  >
                    <td className="px-4 py-2">
                      {m.month === "total" ? "Tổng" : m.month}
                    </td>
                    <td className="px-4 py-2">{m.count}</td>
                    <td className="px-4 py-2">{money(m.pipeline)}</td>
                    <td className="px-4 py-2">{money(m.weighted)}</td>
                    <td className="px-4 py-2">{money(m.commit)}</td>
                    <td className="px-4 py-2">{money(m.bestCase)}</td>
                    <td className="px-4 py-2">{money(m.won)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </BaseView>
  );
}
