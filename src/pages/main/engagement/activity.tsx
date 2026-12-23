import { ACTIVITY_STATUS, ACTIVITY_TYPE, PRIORITY, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  EmployeeSelect,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  PromptDialog,
  QuickFilters,
  StatTiles,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import dayjs from "dayjs";
import { Check, Plus, X } from "lucide-react";
import { useState } from "react";

const EP = `${API}/activities`;
const INV = [
  [`${EP}/pagination`],
  [`${EP}/summary/mine`],
  [`${EP}/opportunities-without-next`],
];
const toIso = (v: string) => (v ? dayjs(v).toISOString() : undefined);

export function ActivityDialog({
  onClose,
  customer,
  opportunityId,
  leadId,
}: {
  onClose: () => void;
  customer?: { id: string; name: string };
  opportunityId?: string;
  leadId?: string;
}) {
  const [who, setWho] = useState<{ id: string; name: string } | null>(
    customer ?? null,
  );
  const [f, setF] = useState({
    activityType: "call",
    subject: "",
    dueAt: dayjs().add(1, "hour").format("YYYY-MM-DDTHH:mm"),
    priority: "normal",
    description: "",
    ownerEmployeeId: "",
    done: false,
    result: "",
  });
  const act = useAct(INV);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Thêm hoạt động"
      description="Việc chưa làm có hạn; ghi việc đã làm ngay thì cần kết quả (QT-43)."
      disabled={!f.subject || (f.done && !f.result)}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: {
            activityType: f.activityType,
            subject: f.subject,
            description: f.description || undefined,
            customerId: who?.id,
            opportunityId,
            leadId,
            ownerEmployeeId: f.ownerEmployeeId || undefined,
            dueAt: toIso(f.dueAt),
            priority: f.priority,
            done: f.done || undefined,
            result: f.done ? f.result : undefined,
          },
        })
      }
    >
      {!opportunityId && !leadId && (
        <Field label="Khách hàng">
          {customer ? (
            <div className="rounded-md border px-3 py-2 text-sm font-medium">
              {customer.name}
            </div>
          ) : (
            <SubjectPicker type="customer" value={who} onChange={setWho} />
          )}
        </Field>
      )}
      <div className="grid grid-cols-3 gap-3">
        <Field label="Loại">
          <NativeSelect
            value={f.activityType}
            onChange={(v) => setF({ ...f, activityType: v || "call" })}
            options={opts(ACTIVITY_TYPE)}
            placeholder="Gọi điện"
          />
        </Field>
        <Field label="Hạn">
          <Input
            type="datetime-local"
            value={f.dueAt}
            onChange={(e) => setF({ ...f, dueAt: e.target.value })}
          />
        </Field>
        <Field label="Ưu tiên">
          <NativeSelect
            value={f.priority}
            onChange={(v) => setF({ ...f, priority: v || "normal" })}
            options={opts(PRIORITY)}
            placeholder="Thường"
          />
        </Field>
      </div>
      <Field label="Tiêu đề" required>
        <Input
          value={f.subject}
          onChange={(e) => setF({ ...f, subject: e.target.value })}
        />
      </Field>
      <Field label="Người làm" hint="Bỏ trống là chính bạn">
        <EmployeeSelect
          value={f.ownerEmployeeId}
          onChange={(v) => setF({ ...f, ownerEmployeeId: v })}
        />
      </Field>
      <Field label="Mô tả">
        <Textarea
          rows={2}
          value={f.description}
          onChange={(e) => setF({ ...f, description: e.target.value })}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.done}
          onChange={(e) => setF({ ...f, done: e.target.checked })}
        />{" "}
        Đã làm xong
      </label>
      {f.done && (
        <Field label="Kết quả" required>
          <Textarea
            rows={2}
            value={f.result}
            onChange={(e) => setF({ ...f, result: e.target.value })}
          />
        </Field>
      )}
    </FormDialog>
  );
}

function CompleteDialog({ a, onClose }: { a: any; onClose: () => void }) {
  const [result, setResult] = useState("");
  const [next, setNext] = useState({
    on: Boolean(a.opportunityId),
    activityType: "call",
    subject: "",
    dueAt: dayjs().add(2, "day").hour(9).minute(0).format("YYYY-MM-DDTHH:mm"),
  });
  const act = useAct(INV);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={`Hoàn thành: ${a.subject}`}
      description={
        a.opportunityId
          ? "Cơ hội còn mở phải có việc kế tiếp (QT-43)."
          : undefined
      }
      submitText="Ghi kết quả"
      disabled={!result || (next.on && !next.subject)}
      onSubmit={() =>
        act.mutate({
          method: "put",
          url: `${EP}/${a.id}/complete`,
          body: {
            result,
            nextActivity: next.on
              ? {
                  activityType: next.activityType,
                  subject: next.subject,
                  dueAt: toIso(next.dueAt),
                }
              : undefined,
          },
        })
      }
    >
      <Field label="Kết quả" required>
        <Textarea
          rows={3}
          value={result}
          onChange={(e) => setResult(e.target.value)}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={next.on}
          onChange={(e) => setNext({ ...next, on: e.target.checked })}
        />{" "}
        Hẹn việc kế tiếp
      </label>
      {next.on && (
        <div className="grid grid-cols-[130px_1fr_200px] gap-2">
          <NativeSelect
            value={next.activityType}
            onChange={(v) => setNext({ ...next, activityType: v || "call" })}
            options={opts(ACTIVITY_TYPE)}
            placeholder="Gọi điện"
          />
          <Input
            placeholder="Việc kế tiếp"
            value={next.subject}
            onChange={(e) => setNext({ ...next, subject: e.target.value })}
          />
          <Input
            type="datetime-local"
            value={next.dueAt}
            onChange={(e) => setNext({ ...next, dueAt: e.target.value })}
          />
        </div>
      )}
    </FormDialog>
  );
}

/** Danh sách hoạt động gọn, dùng trong chi tiết khách hàng/cơ hội. */
export function ActivityList({ where }: { where: Record<string, string> }) {
  const { data } = usePaged<any>(`${EP}/pagination`, {
    skip: 0,
    take: 20,
    where,
  });
  const [done, setDone] = useState<any>(null);
  return (
    <div className="rounded-md border text-sm">
      {data.map((a) => (
        <div
          key={a.id}
          className="flex items-start justify-between gap-2 border-b px-3 py-2 last:border-0"
        >
          <div>
            <div>
              <CrmTag items={ACTIVITY_TYPE} code={a.activityType} />{" "}
              <b>{a.subject}</b> · {a.ownerEmployee?.fullName}
            </div>
            <div className="text-muted-foreground">
              {a.status === "done"
                ? `Xong ${dmyhm(a.completedAt)}: ${a.result}`
                : `Hạn ${dmyhm(a.dueAt)}`}
            </div>
          </div>
          {a.status === "planned" ? (
            <Button size="sm" variant="outline" onClick={() => setDone(a)}>
              Xong
            </Button>
          ) : (
            <CrmTag items={ACTIVITY_STATUS} code={a.status} />
          )}
        </div>
      ))}
      {!data.length && (
        <div className="px-3 py-2 text-muted-foreground">Chưa có hoạt động</div>
      )}
      {done && <CompleteDialog a={done} onClose={() => setDone(null)} />}
    </div>
  );
}

type Quick = "today" | "overdue" | "upcoming" | "done" | "all";
export default function ActivityPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("today");
  const [type, setType] = useState("");
  const [owner, setOwner] = useState("");
  const { data, total, isLoading } = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: {
      due: ["today", "overdue", "upcoming"].includes(quick) ? quick : undefined,
      status: quick === "done" ? "done" : undefined,
      activityType: type || undefined,
      ownerEmployeeId: owner || undefined,
    },
  });
  const { data: mine } = useGet<any>(`${EP}/summary/mine`);
  const { data: noNext } = useGet<any>(`${EP}/opportunities-without-next`);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<any>(null);
  const [cancel, setCancel] = useState<any>(null);
  const [showNoNext, setShowNoNext] = useState(false);
  const act = useAct(INV);
  const columns: TableColumn<any>[] = [
    {
      field: "activityType",
      header: "Loại",
      width: 110,
      body: (r) => <CrmTag items={ACTIVITY_TYPE} code={r.activityType} />,
    },
    { field: "subject", header: "Việc", width: 260 },
    {
      field: "customer",
      header: "Khách hàng",
      width: 200,
      body: (r) => r.customer?.name ?? "—",
    },
    {
      field: "ownerEmployee",
      header: "Người làm",
      width: 150,
      body: (r) => r.ownerEmployee?.fullName,
    },
    {
      field: "dueAt",
      header: "Hạn",
      width: 140,
      body: (r) => (
        <span
          className={
            r.status === "planned" &&
            r.dueAt &&
            dayjs(r.dueAt).isBefore(dayjs())
              ? "font-semibold text-red-600"
              : ""
          }
        >
          {dmyhm(r.dueAt)}
        </span>
      ),
    },
    {
      field: "priority",
      header: "Ưu tiên",
      width: 90,
      body: (r) => <CrmTag items={PRIORITY} code={r.priority} />,
    },
    {
      field: "source",
      header: "Nguồn",
      width: 110,
      body: (r) => (r.source === "manual" ? "Tự tạo" : "Hệ thống"),
    },
    { field: "result", header: "Kết quả", width: 240 },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) => <CrmTag items={ACTIVITY_STATUS} code={r.status} />,
    },
  ];
  const nn: any[] = noNext?.data ?? [];
  return (
    <BaseView>
      <StatTiles
        items={[
          {
            label: "Việc của tôi hôm nay",
            value: mine?.today ?? 0,
            onClick: () => setQuick("today"),
            active: quick === "today",
          },
          {
            label: "Việc của tôi quá hạn",
            value: mine?.overdue ?? 0,
            tone: mine?.overdue ? "text-red-600" : "",
            onClick: () => setQuick("overdue"),
            active: quick === "overdue",
          },
          {
            label: "Cơ hội mở chưa có việc kế tiếp",
            value: nn.length,
            tone: nn.length ? "text-amber-600" : "",
            onClick: () => setShowNoNext(true),
          },
        ]}
      />
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "d",
            icon: <Check className="size-3.5" />,
            tooltip: "Hoàn thành",
            severity: "success",
            visible: (r) => r.status === "planned",
            onClick: setDone,
          },
          {
            key: "c",
            icon: <X className="size-3.5" />,
            tooltip: "Hủy",
            severity: "danger",
            visible: (r) => r.status === "planned",
            onClick: setCancel,
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Thêm hoạt động
            </Button>
            <QuickFilters
              items={[
                ["today", "Hôm nay"],
                ["overdue", "Quá hạn"],
                ["upcoming", "Sắp tới"],
                ["done", "Đã xong"],
                ["all", "Tất cả"],
              ]}
              value={quick}
              onChange={(q) => {
                setQuick(q);
                setPage({ ...page, skip: 0 });
              }}
            />
            <NativeSelect
              value={type}
              onChange={setType}
              options={opts(ACTIVITY_TYPE)}
              placeholder="Mọi loại"
            />
            <div className="w-56">
              <EmployeeSelect
                value={owner}
                onChange={setOwner}
                placeholder="Mọi người"
              />
            </div>
          </div>
        }
      />
      {open && <ActivityDialog onClose={() => setOpen(false)} />}
      {done && <CompleteDialog a={done} onClose={() => setDone(null)} />}
      {cancel && (
        <PromptDialog
          open
          destructive
          onOpenChange={() => setCancel(null)}
          title={`Hủy: ${cancel.subject}`}
          fields={[
            { name: "note", label: "Lý do", type: "textarea", required: true },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/${cancel.id}/cancel`,
              body: v,
            })
          }
        />
      )}
      {showNoNext && (
        <FormDialog
          open
          onOpenChange={setShowNoNext}
          title="Cơ hội mở chưa có việc kế tiếp"
        >
          <div className="rounded-md border text-sm">
            {nn.map((o) => (
              <div
                key={o.id}
                className="flex justify-between border-b px-3 py-1.5 last:border-0"
              >
                <span>
                  {o.code} · {o.name}
                </span>
                <span className="text-muted-foreground">
                  {o.ownerName} · chốt {dmy(o.expectedCloseDate)}
                </span>
              </div>
            ))}
            {!nn.length && (
              <div className="px-3 py-2 text-muted-foreground">Không có</div>
            )}
          </div>
        </FormDialog>
      )}
    </BaseView>
  );
}
