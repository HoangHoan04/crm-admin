import { CALL_PRESENCE } from "@/common/enums";
import {
  API,
  CrmTag,
  EmployeeSelect,
  Field,
  FormDialog,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/call-settings`;
const NUMS: [string, string, string][] = [
  [
    "answerThresholdSeconds",
    "Nghe máy đúng hạn (giây)",
    "Dùng tính chỉ số nghe đúng hạn",
  ],
  [
    "callbackWithinMinutes",
    "Gọi lại cuộc nhỡ trong (phút)",
    "Tự tạo việc gọi lại",
  ],
  ["recordingRetentionDays", "Giữ ghi âm (ngày)", "Hết hạn thì xóa đường dẫn"],
];

export default function CallSettingPage() {
  const { data } = useGet<any>(EP);
  const { data: agents, isLoading } = useGet<any>(`${EP}/agents`);
  const act = useAct([[EP], [`${EP}/agents`]]);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const [a, setA] = useState<any>(null);
  const s = { ...(data?.data ?? {}), ...edit } as any;
  const columns: TableColumn<any>[] = [
    {
      field: "employee",
      header: "Nhân viên",
      width: 240,
      body: (r) => r.employee?.fullName,
    },
    { field: "extension", header: "Máy lẻ", width: 120 },
    { field: "groupCode", header: "Nhóm nhận cuộc", width: 170 },
    {
      field: "presence",
      header: "Đang",
      width: 120,
      body: (r) => <CrmTag items={CALL_PRESENCE} code={r.presence} />,
    },
  ];
  return (
    <BaseView>
      <div className="mb-5 flex max-w-3xl flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-3">
          {NUMS.map(([k, label, hint]) => (
            <Field key={k} label={label} hint={hint}>
              <Input
                type="number"
                value={s[k] ?? ""}
                onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}
              />
            </Field>
          ))}
        </div>
        <Field label="Câu báo có ghi âm, đọc trước mỗi cuộc" required>
          <Textarea
            value={s.recordingNotice ?? ""}
            onChange={(e) =>
              setEdit({ ...edit, recordingNotice: e.target.value })
            }
          />
        </Field>
        <Button
          size="sm"
          className="self-start"
          disabled={!Object.keys(edit).length || !s.recordingNotice?.trim()}
          onClick={() =>
            act.mutate(
              {
                method: "put",
                url: EP,
                body: {
                  ...Object.fromEntries(
                    NUMS.map(([k]) => [k, Number(s[k] ?? 0)]),
                  ),
                  recordingNotice: s.recordingNotice,
                },
              },
              { onSuccess: () => setEdit({}) },
            )
          }
        >
          Lưu thiết lập
        </Button>
      </div>
      <TableCustom<any>
        data={agents?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa khai báo máy lẻ"
        rowActions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Sửa",
            severity: "warning",
            onClick: setA,
          },
          {
            key: "d",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Bỏ máy lẻ",
            severity: "danger",
            onClick: (r) =>
              act.mutate({ method: "delete", url: `${EP}/agents/${r.id}` }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="sm"
                onClick={() =>
                  setA({ employeeId: "", extension: "", groupCode: "CSKH" })
                }
              >
                <Plus className="size-3.5" /> Khai báo máy lẻ
              </Button>
              <span className="text-xs text-muted-foreground">
                Khách quen được chuyển tới người phụ trách; người đó bận thì
                chuyển người khác cùng nhóm, số lạ vào nhóm CSKH.
              </span>
            </div>
          ),
        }}
      />
      {a && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setA(null)}
          title="Máy lẻ của nhân viên"
          disabled={!a.employeeId || !a.extension || !a.groupCode}
          onSubmit={() =>
            act.mutate({
              method: a.id ? "patch" : "post",
              url: `${EP}/agents${a.id ? `/${a.id}` : ""}`,
              body: {
                employeeId: a.employeeId,
                extension: a.extension,
                groupCode: a.groupCode,
              },
            })
          }
        >
          <Field label="Nhân viên" required>
            <EmployeeSelect
              value={a.employeeId}
              onChange={(v) => setA({ ...a, employeeId: v })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Số máy lẻ" required>
              <Input
                value={a.extension}
                onChange={(e) => setA({ ...a, extension: e.target.value })}
              />
            </Field>
            <Field label="Nhóm nhận cuộc" required>
              <Input
                value={a.groupCode}
                onChange={(e) => setA({ ...a, groupCode: e.target.value })}
              />
            </Field>
          </div>
        </FormDialog>
      )}
    </BaseView>
  );
}
