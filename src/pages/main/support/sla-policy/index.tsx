import { crmOptions, enumLabel, TICKET_PRIORITY } from "@/common/enums";
import { ActiveTag, PromptDialog } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SlaPolicyDto } from "@/dto";
import {
  calendarHooks,
  useSaveSlaPolicy,
  useSlaPolicies,
} from "@/hooks/support";
import { Edit, Plus } from "lucide-react";
import { useState } from "react";

const fmt = (m: number) =>
  m % 480 === 0 && m >= 480
    ? `${m / 480} ngày làm việc`
    : m % 60 === 0
      ? `${m / 60} giờ`
      : `${m} phút`;

/** Cam kết thời gian theo mức ưu tiên; phút tính theo giờ làm việc của lịch. */
export default function SlaPolicyPage() {
  const { data, isLoading } = useSlaPolicies();
  const save = useSaveSlaPolicy();
  const { data: calendars } = calendarHooks.useSelectBox<{
    label: string;
    value: string;
  }>();
  const [editing, setEditing] = useState<SlaPolicyDto | null | undefined>(
    undefined,
  );

  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Cam kết SLA</CardTitle>
            <p className="text-sm text-muted-foreground">
              Mỗi mức ưu tiên có một cam kết đang dùng. Thời gian tính theo giờ
              làm việc, bỏ qua ngoài giờ và ngày nghỉ.
            </p>
          </div>
          <Button size="sm" onClick={() => setEditing(null)}>
            <Plus className="size-3.5" /> Thêm
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                {[
                  "Mã",
                  "Tên",
                  "Ưu tiên",
                  "Phản hồi",
                  "Giải quyết",
                  "Cảnh báo ở",
                  "Lịch",
                  "Trạng thái",
                  "",
                ].map((h) => (
                  <th key={h} className="py-2 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="py-2 pr-3">{p.code}</td>
                  <td className="py-2 pr-3">{p.name}</td>
                  <td className="py-2 pr-3">
                    {enumLabel(TICKET_PRIORITY, p.priority)}
                  </td>
                  <td className="py-2 pr-3">{fmt(p.firstResponseMinutes)}</td>
                  <td className="py-2 pr-3">{fmt(p.resolutionMinutes)}</td>
                  <td className="py-2 pr-3">{Number(p.warnAtPercent)}%</td>
                  <td className="py-2 pr-3">{p.calendar?.name}</td>
                  <td className="py-2 pr-3">
                    <ActiveTag isActive={p.isActive} />
                  </td>
                  <td className="py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditing(p)}
                    >
                      <Edit className="size-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <PromptDialog
        open={editing !== undefined}
        onOpenChange={(o) => !o && setEditing(undefined)}
        title={editing ? `Sửa ${editing.code}` : "Thêm cam kết"}
        fields={[
          ...(editing
            ? []
            : [
                {
                  name: "code",
                  label: "Mã",
                  type: "text" as const,
                  required: true,
                },
              ]),
          {
            name: "name",
            label: "Tên",
            type: "text",
            required: true,
            defaultValue: editing?.name,
          },
          {
            name: "priority",
            label: "Mức ưu tiên",
            type: "select",
            required: true,
            options: crmOptions.ticketPriority,
            defaultValue: editing?.priority,
          },
          {
            name: "firstResponseMinutes",
            label: "Phản hồi trong (phút làm việc)",
            type: "number",
            required: true,
            defaultValue: editing?.firstResponseMinutes,
            hint: "1 ngày làm việc của lịch hành chính = 480 phút",
          },
          {
            name: "resolutionMinutes",
            label: "Giải quyết trong (phút làm việc)",
            type: "number",
            required: true,
            defaultValue: editing?.resolutionMinutes,
          },
          {
            name: "warnAtPercent",
            label: "Cảnh báo khi dùng (%)",
            type: "number",
            defaultValue: editing ? Number(editing.warnAtPercent) : 80,
          },
          {
            name: "businessCalendarId",
            label: "Lịch làm việc",
            type: "select",
            required: true,
            options: calendars.map((c) => ({ label: c.label, value: c.value })),
            defaultValue: editing?.businessCalendarId,
          },
        ]}
        onSubmit={(v) => save.mutate({ ...v, id: editing?.id })}
      />
    </BaseView>
  );
}
