import { ROUTES } from "@/common/constants";
import {
  AUTOMATION_CONDITION,
  AUTOMATION_EXIT,
  AUTOMATION_STATUS,
  AUTOMATION_STEP,
  AUTOMATION_TRIGGER,
  ENROLL_EXIT,
  ENROLL_STATUS,
  opts,
  SEND_CHANNEL,
} from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  RemoteSelect,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { ArrowDown, ArrowUp, History, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const EP = `${API}/automations`;
const NEED_DAYS = [
  "no_purchase_days",
  "order_delivered",
  "contract_expiring",
  "warranty_expiring",
  "quotation_no_response",
];
const ONLY_IF = [
  { value: "clicked_last", label: "Chỉ khi đã bấm tin trước" },
  { value: "not_clicked_last", label: "Chỉ khi chưa bấm tin trước" },
];
const RESULT: Record<string, string> = {
  done: "Đã làm",
  waiting: "Đang chờ",
  skipped: "Bỏ qua",
  blocked: "Không gửi",
  exited: "Ra khỏi kịch bản",
  error: "Lỗi",
};

type Row = Record<string, any>;
const EMPTY = {
  name: "",
  description: "",
  trigger: { type: "lead_created" } as Row,
  conditions: [] as Row[],
  exitConditions: [{ type: "converted" }] as Row[],
  steps: [{ type: "send", channel: "email", subject: "", body: "" }] as Row[],
};

const num = (v: unknown) => (v === "" || v == null ? undefined : Number(v));
/** Bỏ ô trống và đổi số trước khi gửi. */
const clean = (r: Row) =>
  Object.fromEntries(
    Object.entries(r)
      .map(([k, v]) =>
        ["days", "hours", "delta"].includes(k) ? [k, num(v)] : [k, v],
      )
      .filter(([, v]) => v !== "" && v != null),
  );

function StepEditor({
  s,
  i,
  tests,
  onChange,
}: {
  s: Row;
  i: number;
  tests: any[];
  onChange: (s: Row) => void;
}) {
  const set = (p: Row) => onChange({ ...s, ...p });
  return (
    <div className="grid flex-1 gap-2 md:grid-cols-3">
      <NativeSelect
        value={s.type}
        onChange={(v) => v && onChange({ type: v })}
        options={opts(AUTOMATION_STEP)}
      />
      {s.type !== "wait" && (
        <NativeSelect
          value={s.onlyIf === "always" ? "" : s.onlyIf}
          onChange={(v) => set({ onlyIf: v })}
          options={ONLY_IF}
          placeholder="Luôn chạy"
        />
      )}
      {s.type === "wait" && (
        <>
          <Input
            type="number"
            aria-label={`Bước ${i + 1}: số ngày chờ`}
            placeholder="Số ngày"
            value={s.days ?? ""}
            onChange={(e) => set({ days: e.target.value })}
          />
          <Input
            type="number"
            aria-label={`Bước ${i + 1}: số giờ chờ`}
            placeholder="Số giờ"
            value={s.hours ?? ""}
            onChange={(e) => set({ hours: e.target.value })}
          />
        </>
      )}
      {s.type === "send" && (
        <>
          <NativeSelect
            value={s.channel}
            onChange={(v) => set({ channel: v })}
            options={opts(SEND_CHANNEL)}
            placeholder="Chọn kênh"
          />
          <NativeSelect
            className="md:col-span-3"
            value={s.abTestId}
            onChange={(v) => set({ abTestId: v })}
            options={tests.map((t) => ({ value: t.id, label: t.name }))}
            placeholder="Một mẫu tin, không so sánh"
          />
          {!s.abTestId && (
            <>
              {s.channel === "email" && (
                <Input
                  className="md:col-span-3"
                  placeholder="Tiêu đề email"
                  value={s.subject ?? ""}
                  onChange={(e) => set({ subject: e.target.value })}
                />
              )}
              <Textarea
                className="md:col-span-3"
                placeholder="Nội dung. Viết {{ten}} để chèn tên người nhận."
                value={s.body ?? ""}
                onChange={(e) => set({ body: e.target.value })}
              />
            </>
          )}
        </>
      )}
      {s.type === "task" && (
        <>
          <Input
            className="md:col-span-3"
            placeholder="Việc cần làm, ví dụ: Gọi hỏi thăm {{ten}}"
            value={s.subject ?? ""}
            onChange={(e) => set({ subject: e.target.value })}
          />
          <Textarea
            className="md:col-span-3"
            placeholder="Hướng dẫn thêm"
            value={s.body ?? ""}
            onChange={(e) => set({ body: e.target.value })}
          />
        </>
      )}
      {(s.type === "score" || s.type === "points") && (
        <Input
          type="number"
          aria-label={`Bước ${i + 1}: số điểm`}
          placeholder="Số điểm"
          value={s.delta ?? ""}
          onChange={(e) => set({ delta: e.target.value })}
        />
      )}
    </div>
  );
}

function RuleRows({
  rows,
  items,
  onChange,
  empty,
}: {
  rows: Row[];
  items: any;
  onChange: (r: Row[]) => void;
  empty: string;
}) {
  const upd = (i: number, p: Row) =>
    onChange(rows.map((r, k) => (k === i ? { ...r, ...p } : r)));
  return (
    <div className="flex flex-col gap-2">
      {rows.map((r, i) => (
        <div key={i} className="flex items-center gap-2">
          <NativeSelect
            value={r.type}
            onChange={(v) => v && upd(i, { type: v, value: "" })}
            options={opts(items)}
          />
          {r.type === "consent" && (
            <NativeSelect
              value={r.value}
              onChange={(v) => upd(i, { value: v })}
              options={opts(SEND_CHANNEL)}
              placeholder="Kênh"
            />
          )}
          {r.type === "customer_type" && (
            <NativeSelect
              value={r.value}
              onChange={(v) => upd(i, { value: v })}
              options={[
                { value: "company", label: "Công ty" },
                { value: "individual", label: "Cá nhân" },
              ]}
            />
          )}
          {r.type === "customer_group" && (
            <RemoteSelect
              url={API_ENDPOINTS.CUSTOMER_GROUP.SELECT_BOX}
              value={r.value}
              onChange={(v) => upd(i, { value: v })}
            />
          )}
          {["lead_score_min", "score_reached"].includes(r.type) && (
            <Input
              type="number"
              className="w-24"
              placeholder="Điểm"
              value={r.value ?? ""}
              onChange={(e) =>
                upd(i, {
                  value: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            />
          )}
          <Button
            size="icon-sm"
            variant="ghost"
            title="Bỏ"
            onClick={() => onChange(rows.filter((_, k) => k !== i))}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ))}
      {!rows.length && (
        <span className="text-sm text-muted-foreground">{empty}</span>
      )}
      <Button
        size="sm"
        variant="outline"
        className="self-start"
        onClick={() =>
          onChange([...rows, { type: Object.keys(items)[0], value: "" }])
        }
      >
        <Plus className="size-3.5" /> Thêm
      </Button>
    </div>
  );
}

function People({ id, active }: { id: string; active: boolean }) {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${EP}/${id}/enrollments/pagination`, page);
  const act = useAct([[`${EP}/${id}/enrollments/pagination`], [EP]]);
  const [log, setLog] = useState<any>(null);
  const { data: logs } = useGet<any>(
    log ? `${EP}/enrollments/${log.id}/log` : null,
  );
  const [add, setAdd] = useState(false);
  const [type, setType] = useState<"customer" | "lead">("customer");
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "displayName", header: "Người nhận", width: 220 },
    {
      field: "enrolledAt",
      header: "Vào lúc",
      width: 140,
      body: (r) => dmyhm(r.enrolledAt),
    },
    {
      field: "stepIndex",
      header: "Đã qua",
      width: 90,
      body: (r) => `${r.stepIndex} bước`,
    },
    {
      field: "nextRunAt",
      header: "Bước kế lúc",
      width: 140,
      body: (r) => dmyhm(r.nextRunAt),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) => <CrmTag items={ENROLL_STATUS} code={r.status} />,
    },
    {
      field: "exitReason",
      header: "Lý do ra",
      width: 170,
      body: (r) => ENROLL_EXIT[r.exitReason] ?? r.exitReason ?? "—",
    },
  ];
  return (
    <>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có ai trong kịch bản"
        actions={[
          {
            key: "l",
            icon: <History className="size-3.5" />,
            tooltip: "Từng bước đã chạy",
            severity: "info",
            onClick: setLog,
          },
        ]}
        toolbar={
          active ? (
            <Button size="sm" variant="outline" onClick={() => setAdd(true)}>
              <Plus className="size-3.5" /> Thêm người bằng tay
            </Button>
          ) : undefined
        }
      />
      <FormDialog
        open={add}
        onOpenChange={setAdd}
        title="Thêm người vào kịch bản"
        disabled={!who}
        onSubmit={async () => {
          await act.mutate({
            method: "post",
            url: `${EP}/${id}/enroll`,
            body: { subjectType: type, subjectIds: [who!.id] },
          });
          setWho(null);
        }}
      >
        <NativeSelect
          value={type}
          onChange={(v) => {
            if (!v) return;
            setType(v as typeof type);
            setWho(null);
          }}
          options={[
            { value: "customer", label: "Khách hàng" },
            { value: "lead", label: "Tiềm năng" },
          ]}
        />
        <SubjectPicker type={type} value={who} onChange={setWho} />
      </FormDialog>
      <FormDialog
        open={!!log}
        onOpenChange={(o) => !o && setLog(null)}
        title={log?.displayName ?? ""}
      >
        {(logs?.data ?? []).map((l: any) => (
          <div key={l.id} className="border-b pb-2 text-sm">
            <b>
              Bước {l.stepIndex + 1}: {AUTOMATION_STEP[l.action]?.name}
            </b>{" "}
            · {RESULT[l.result] ?? l.result}
            <div className="text-xs text-muted-foreground">
              {dmyhm(l.createdDate)}{" "}
              {l.result === "exited"
                ? (ENROLL_EXIT[l.detail] ?? l.detail)
                : l.detail}
            </div>
          </div>
        ))}
      </FormDialog>
    </>
  );
}

function Editor({ id, data }: { id?: string; data?: any }) {
  const nav = useNavigate();
  const cur = data?.current;
  const [f, setF] = useState(() =>
    cur
      ? {
          name: data.name,
          description: data.description ?? "",
          trigger: cur.trigger,
          conditions: cur.conditions,
          exitConditions: cur.exitConditions,
          steps: cur.steps,
        }
      : EMPTY,
  );
  const [dirty, setDirty] = useState(!id);
  const upd = (p: Partial<typeof EMPTY>) => {
    setF({ ...f, ...p });
    setDirty(true);
  };
  const { data: tests } = useGet<any>(`${API}/ab-tests`);
  const act = useAct([[EP], ...(id ? [[`${EP}/${id}`]] : [])]);
  const setStep = (i: number, s: Row) =>
    upd({ steps: f.steps.map((x: Row, k: number) => (k === i ? s : x)) });
  const move = (i: number, d: number) => {
    const a = [...f.steps];
    [a[i], a[i + d]] = [a[i + d], a[i]];
    upd({ steps: a });
  };
  const save = async () => {
    const r: any = await act.mutate({
      method: id ? "patch" : "post",
      url: id ? `${EP}/${id}` : EP,
      body: {
        name: f.name,
        description: f.description || undefined,
        trigger: clean(f.trigger),
        conditions: f.conditions.map(clean),
        exitConditions: f.exitConditions.map(clean),
        steps: f.steps.map(clean),
      },
    });
    setDirty(false);
    if (!id && r?.data?.id)
      nav(
        ROUTES.MAIN.AUTOMATION_GROUP.children.AUTOMATION.children.DETAIL.path.replace(
          ":id",
          r.data.id,
        ),
        { replace: true },
      );
  };
  const go = (a: string) =>
    act.mutate({ method: "put", url: `${EP}/${id}/${a}` });
  const unpublished = id && !cur?.publishedAt;
  return (
    <div className="flex flex-col gap-4 pb-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            {id ? `${data.code} · bản ${cur?.versionNo}` : "Kịch bản mới"}
            {id && <CrmTag items={AUTOMATION_STATUS} code={data.status} />}
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={dirty ? "default" : "outline"}
              disabled={!dirty || !f.name.trim()}
              onClick={() => void save().catch(() => {})}
            >
              Lưu nháp
            </Button>
            {id && data.status !== "archived" && (
              <>
                {(unpublished || data.status !== "active") && (
                  <Button
                    size="sm"
                    disabled={dirty}
                    title={dirty ? "Lưu trước khi phát hành" : undefined}
                    onClick={() => go("publish")}
                  >
                    {data.status === "paused" && !unpublished
                      ? "Chạy lại"
                      : "Phát hành"}
                  </Button>
                )}
                {data.status === "active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => go("pause")}
                  >
                    Tạm dừng
                  </Button>
                )}
                {data.status !== "active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => go("archive")}
                  >
                    Lưu trữ
                  </Button>
                )}
              </>
            )}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {id && data.status === "active" && (
            <p className="text-xs text-muted-foreground">
              Sửa kịch bản đang chạy sẽ tạo bản mới. Người đang đi dở vẫn theo
              bản cũ; bản mới chỉ áp dụng sau khi phát hành.
            </p>
          )}
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Tên kịch bản" required>
              <Input
                value={f.name}
                onChange={(e) => upd({ name: e.target.value })}
              />
            </Field>
            <Field label="Mục đích">
              <Input
                value={f.description}
                onChange={(e) => upd({ description: e.target.value })}
              />
            </Field>
            <Field label="Bắt đầu khi" required>
              <div className="flex gap-2">
                <NativeSelect
                  value={f.trigger.type}
                  onChange={(v) => v && upd({ trigger: { type: v } })}
                  options={opts(AUTOMATION_TRIGGER)}
                />
                {NEED_DAYS.includes(f.trigger.type) && (
                  <Input
                    type="number"
                    className="w-28"
                    placeholder="Số ngày"
                    value={f.trigger.days ?? ""}
                    onChange={(e) =>
                      upd({ trigger: { ...f.trigger, days: e.target.value } })
                    }
                  />
                )}
                {f.trigger.type === "lead_created" && (
                  <RemoteSelect
                    url={API_ENDPOINTS.LEAD_SOURCE.SELECT_BOX}
                    value={f.trigger.leadSourceId}
                    onChange={(v) =>
                      upd({ trigger: { ...f.trigger, leadSourceId: v } })
                    }
                    placeholder="Mọi nguồn"
                  />
                )}
              </div>
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Chỉ nhận người thỏa mọi điều kiện">
              <RuleRows
                rows={f.conditions}
                items={AUTOMATION_CONDITION}
                onChange={(conditions) => upd({ conditions })}
                empty="Nhận tất cả"
              />
            </Field>
            <Field
              label="Ra khỏi kịch bản khi"
              required
              hint="Khách từ chối nhận tin thì luôn được cho ra ngay."
            >
              <RuleRows
                rows={f.exitConditions}
                items={AUTOMATION_EXIT}
                onChange={(exitConditions) => upd({ exitConditions })}
                empty="Phải có ít nhất một điều kiện"
              />
            </Field>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Các bước</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {f.steps.map((s: Row, i: number) => (
            <div key={i} className="flex gap-3 rounded-md border p-3">
              <span className="w-6 text-lg font-bold text-muted-foreground">
                {i + 1}
              </span>
              <StepEditor
                s={s}
                i={i}
                tests={(tests?.data ?? []).filter(
                  (t: any) => t.status !== "concluded" || t.id === s.abTestId,
                )}
                onChange={(x) => setStep(i, x)}
              />
              <div className="flex flex-col">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  title="Lên"
                  disabled={!i}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  title="Xuống"
                  disabled={i === f.steps.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  title="Xóa bước"
                  onClick={() =>
                    upd({
                      steps: f.steps.filter((_: Row, k: number) => k !== i),
                    })
                  }
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            className="self-start"
            onClick={() => upd({ steps: [...f.steps, { type: "wait" }] })}
          >
            <Plus className="size-3.5" /> Thêm bước
          </Button>
        </CardContent>
      </Card>
      {id && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Người trong kịch bản</CardTitle>
          </CardHeader>
          <CardContent>
            <People id={id} active={data.status === "active"} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/** Soạn, phát hành và theo dõi một kịch bản tiếp thị (NV-16). */
export default function ScenarioDetailPage() {
  const { id = "new" } = useParams<{ id: string }>();
  const isNew = id === "new";
  const { data, isLoading } = useGet<any>(isNew ? null : `${EP}/${id}`);
  if (!isNew && (isLoading || !data)) return <BaseView isLoading />;
  return (
    <BaseView>
      <Editor
        key={isNew ? "new" : `${id}-${data.data.current?.id}`}
        id={isNew ? undefined : id}
        data={data?.data}
      />
    </BaseView>
  );
}
