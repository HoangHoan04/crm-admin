import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { WeeklyHours } from "@/dto";
import { calendarHooks, useSaveHolidays } from "@/hooks/support";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const DAYS = [
  ["1", "Thứ Hai"],
  ["2", "Thứ Ba"],
  ["3", "Thứ Tư"],
  ["4", "Thứ Năm"],
  ["5", "Thứ Sáu"],
  ["6", "Thứ Bảy"],
  ["0", "Chủ nhật"],
];
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export default function CalendarDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = calendarHooks.useDetail(id);
  const { onUpdate, isLoading: saving } = calendarHooks.useUpdate();
  const saveHolidays = useSaveHolidays(id ?? "");
  const [hours, setHours] = useState<WeeklyHours>({});
  const [holidays, setHolidays] = useState<
    { holidayDate: string; name: string }[]
  >([]);
  useEffect(() => {
    if (data) {
      setHours(data.weeklyHours ?? {});
      setHolidays(
        (data.holidays ?? []).map((h) => ({
          holidayDate: String(h.holidayDate).slice(0, 10),
          name: h.name,
        })),
      );
    }
  }, [data]);
  const setRange = (d: string, i: number, j: 0 | 1, v: string) =>
    setHours((h) => ({
      ...h,
      [d]: (h[d] ?? []).map((r, idx) =>
        idx === i ? (j === 0 ? [v, r[1]] : [r[0], v]) : r,
      ) as [string, string][],
    }));
  const weekTotal = Object.values(hours)
    .flat()
    .reduce((s, [a, b]) => s + Math.max(0, mins(b) - mins(a)), 0);

  return (
    <BaseView isLoading={isLoading}>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {data?.name} – giờ làm việc
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Tổng {Math.round((weekTotal / 60) * 10) / 10} giờ/tuần · múi giờ{" "}
              {data?.timezone}
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {DAYS.map(([d, label]) => (
              <div
                key={d}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="w-24 font-medium">{label}</span>
                {(hours[d] ?? []).map((r, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 rounded-md border px-2 py-1"
                  >
                    <Input
                      type="time"
                      className="h-8 w-28"
                      value={r[0]}
                      onChange={(e) => setRange(d, i, 0, e.target.value)}
                    />
                    –
                    <Input
                      type="time"
                      className="h-8 w-28"
                      value={r[1]}
                      onChange={(e) => setRange(d, i, 1, e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setHours((h) => ({
                          ...h,
                          [d]: (h[d] ?? []).filter((_, idx) => idx !== i),
                        }))
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </span>
                ))}
                {!(hours[d] ?? []).length && (
                  <span className="text-muted-foreground">Nghỉ</span>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setHours((h) => ({
                      ...h,
                      [d]: [...(h[d] ?? []), ["08:00", "17:00"]],
                    }))
                  }
                >
                  <Plus className="size-3.5" /> Khung giờ
                </Button>
              </div>
            ))}
            <div className="flex justify-end">
              <Button
                disabled={saving}
                onClick={() =>
                  onUpdate({
                    id: id!,
                    weeklyHours: Object.fromEntries(
                      Object.entries(hours).filter(([, v]) => v.length),
                    ),
                  } as any)
                }
              >
                Lưu giờ làm
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ngày nghỉ</CardTitle>
            <p className="text-sm text-muted-foreground">
              Thêm Tết Nguyên đán, Giỗ Tổ (âm lịch) và ngày nghỉ bù theo thông
              báo hằng năm.
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {holidays.map((h, i) => (
              <div key={i} className="flex items-center gap-2">
                <Input
                  type="date"
                  className="w-44"
                  value={h.holidayDate}
                  onChange={(e) =>
                    setHolidays((a) =>
                      a.map((x, idx) =>
                        idx === i ? { ...x, holidayDate: e.target.value } : x,
                      ),
                    )
                  }
                />
                <Input
                  value={h.name}
                  onChange={(e) =>
                    setHolidays((a) =>
                      a.map((x, idx) =>
                        idx === i ? { ...x, name: e.target.value } : x,
                      ),
                    )
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setHolidays((a) => a.filter((_, idx) => idx !== i))
                  }
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
            <div className="flex justify-between">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setHolidays((a) => [...a, { holidayDate: "", name: "" }])
                }
              >
                <Plus className="size-3.5" /> Thêm ngày
              </Button>
              <Button
                disabled={saveHolidays.isLoading}
                onClick={() =>
                  saveHolidays.mutate(
                    holidays
                      .filter((h) => h.holidayDate && h.name)
                      .sort((a, b) =>
                        a.holidayDate.localeCompare(b.holidayDate),
                      ),
                  )
                }
              >
                Lưu ngày nghỉ
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </BaseView>
  );
}
