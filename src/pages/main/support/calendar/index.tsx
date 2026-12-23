import { ROUTES } from "@/common/constants";
import { PromptDialog } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { calendarHooks } from "@/hooks/support";
import { useRouter } from "@/routes/hooks";
import { Edit, Plus } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.SUPPORT.children.CALENDAR;
const DEFAULT = {
  "1": [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  "2": [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  "3": [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  "4": [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
  "5": [
    ["08:00", "12:00"],
    ["13:00", "17:00"],
  ],
};

export default function CalendarListPage() {
  const router = useRouter();
  const { data, isLoading } = calendarHooks.usePagination({
    skip: 0,
    take: 100,
    where: {},
  });
  const [open, setOpen] = useState(false);
  const { onCreate } = calendarHooks.useCreate(
    (res: any) =>
      res?.data?.id &&
      router.push(R.children.DETAIL.path.replace(":id", res.data.id)),
  );
  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Lịch làm việc</CardTitle>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Thêm lịch
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {data.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between rounded-md border p-3 text-sm"
            >
              <div>
                <b>{c.name}</b>{" "}
                <span className="text-muted-foreground">
                  ({c.code} · {c.timezone})
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  router.push(R.children.DETAIL.path.replace(":id", c.id))
                }
              >
                <Edit className="size-3.5" /> Sửa giờ & ngày nghỉ
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
      <PromptDialog
        open={open}
        onOpenChange={setOpen}
        title="Thêm lịch làm việc"
        fields={[
          { name: "code", label: "Mã", type: "text", required: true },
          { name: "name", label: "Tên", type: "text", required: true },
          {
            name: "timezone",
            label: "Múi giờ",
            type: "text",
            defaultValue: "Asia/Ho_Chi_Minh",
          },
        ]}
        onSubmit={(v) => onCreate({ ...v, weeklyHours: DEFAULT } as any)}
      />
    </BaseView>
  );
}
