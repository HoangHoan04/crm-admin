import { ROUTES } from "@/common/constants";
import { DSR_STATUS, DSR_TYPE, opts, SUBJECT_TYPE } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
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
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye, Plus } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.DATA_REQUEST;
const R = ROUTES.MAIN.PRIVACY.children.DATA_REQUEST;

export function DueText({ r }: { r: any }) {
  if (!["new", "acknowledged"].includes(r.status))
    return (
      <span className="text-muted-foreground">{dmyhm(r.completedAt)}</span>
    );
  if (r.overdue) return <b className="text-red-600">Quá hạn</b>;
  return (
    <span className={r.daysLeft <= 3 ? "font-semibold text-amber-600" : ""}>
      Còn {r.daysLeft} ngày
    </span>
  );
}

export function NewDataRequestDialog({
  open,
  onOpenChange,
  subject,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  subject?: { type: "customer" | "lead"; id: string; name: string };
  onCreated?: (id: string) => void;
}) {
  const [type, setType] = useState<"customer" | "lead">("customer");
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [f, setF] = useState({
    requestType: "",
    channel: "email",
    detail: "",
    involvesProcessor: false,
    receivedAt: "",
  });
  const act = useAct(
    [[EP.PAGINATION], [EP.SUMMARY]],
    (r) => r?.data?.id && onCreated?.(r.data.id),
  );
  const target = subject
    ? { type: subject.type, id: subject.id }
    : who
      ? { type, id: who.id }
      : null;
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Tiếp nhận yêu cầu về dữ liệu cá nhân"
      description="Phải phản hồi trong 2 ngày làm việc. Yêu cầu rút đồng ý được dừng gửi tin ngay khi tiếp nhận."
      submitText="Tiếp nhận"
      disabled={!target || !f.requestType}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP.ROOT,
          body: {
            subjectType: target!.type,
            subjectId: target!.id,
            ...f,
            detail: f.detail || undefined,
            receivedAt: f.receivedAt
              ? new Date(f.receivedAt).toISOString()
              : undefined,
          },
        })
      }
    >
      {subject ? (
        <Field label="Người yêu cầu">
          <div className="rounded-md border px-3 py-2 text-sm font-medium">
            {subject.name}
          </div>
        </Field>
      ) : (
        <>
          <Field label="Loại">
            <NativeSelect
              value={type}
              onChange={(v) => {
                setType((v || "customer") as any);
                setWho(null);
              }}
              options={[
                { label: "Khách hàng", value: "customer" },
                { label: "Tiềm năng", value: "lead" },
              ]}
              placeholder="Khách hàng"
            />
          </Field>
          <Field label="Người yêu cầu" required>
            <SubjectPicker type={type} value={who} onChange={setWho} />
          </Field>
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Yêu cầu" required>
          <NativeSelect
            value={f.requestType}
            onChange={(v) => setF({ ...f, requestType: v })}
            options={opts(DSR_TYPE)}
          />
        </Field>
        <Field label="Nhận qua">
          <NativeSelect
            value={f.channel}
            onChange={(v) => setF({ ...f, channel: v || "email" })}
            options={[
              ["email", "Email"],
              ["phone", "Điện thoại"],
              ["paper", "Văn bản"],
              ["in_store", "Tại cửa hàng"],
              ["web_form", "Biểu mẫu web"],
            ].map(([value, label]) => ({ value, label }))}
            placeholder="Email"
          />
        </Field>
      </div>
      <Field label="Nhận lúc" hint="Bỏ trống nếu là bây giờ">
        <Input
          type="datetime-local"
          value={f.receivedAt}
          onChange={(e) => setF({ ...f, receivedAt: e.target.value })}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={f.involvesProcessor}
          onChange={(e) => setF({ ...f, involvesProcessor: e.target.checked })}
        />
        Có bên xử lý hoặc bên thứ ba giữ dữ liệu (hạn dài hơn)
      </label>
      <Field label="Nội dung">
        <Textarea
          rows={3}
          value={f.detail}
          onChange={(e) => setF({ ...f, detail: e.target.value })}
        />
      </Field>
    </FormDialog>
  );
}

type Quick = "open" | "overdue" | "all";
export default function DataRequestListPage() {
  const router = useRouter();
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [quick, setQuick] = useState<Quick>("open");
  const [type, setTypeF] = useState("");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: {
      openOnly: quick === "open" || undefined,
      overdue: quick === "overdue" || undefined,
      requestType: type || undefined,
    },
  });
  const { data: sum } = useGet<any>(EP.SUMMARY);
  const [open, setOpen] = useState(false);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "subjectName", header: "Người yêu cầu", width: 220 },
    {
      field: "subjectType",
      header: "Loại",
      width: 110,
      body: (r) => <CrmTag items={SUBJECT_TYPE} code={r.subjectType} />,
    },
    {
      field: "requestType",
      header: "Yêu cầu",
      width: 140,
      body: (r) => <CrmTag items={DSR_TYPE} code={r.requestType} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={DSR_STATUS} code={r.status} />,
    },
    {
      field: "receivedAt",
      header: "Nhận lúc",
      width: 150,
      body: (r) => dmyhm(r.receivedAt),
    },
    {
      field: "ackDueAt",
      header: "Hạn phản hồi",
      width: 160,
      body: (r) => (
        <span className={r.ackOverdue ? "font-semibold text-red-600" : ""}>
          {dmyhm(r.ackDueAt)}
        </span>
      ),
    },
    {
      field: "effectiveDueAt",
      header: "Hạn hoàn thành",
      width: 150,
      body: (r) => dmyhm(r.effectiveDueAt),
    },
    {
      field: "daysLeft",
      header: "Còn lại",
      width: 120,
      body: (r) => <DueText r={r} />,
    },
  ];
  return (
    <BaseView>
      <StatTiles
        items={[
          { label: "Đang xử lý", value: sum?.open ?? "—" },
          {
            label: "Quá hạn phản hồi 2 ngày",
            value: sum?.ackOverdue ?? "—",
            tone: sum?.ackOverdue ? "text-red-600" : "",
          },
          {
            label: "Quá hạn hoàn thành",
            value: sum?.overdue ?? "—",
            tone: sum?.overdue ? "text-red-600" : "",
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
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) =>
              router.push(R.children.DETAIL.path.replace(":id", r.id)),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Tiếp nhận yêu cầu
            </Button>
            <QuickFilters
              items={[
                ["open", "Đang xử lý"],
                ["overdue", "Quá hạn"],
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
              onChange={setTypeF}
              options={opts(DSR_TYPE)}
              placeholder="Mọi loại"
            />
          </div>
        }
      />
      <NewDataRequestDialog
        open={open}
        onOpenChange={setOpen}
        onCreated={(id) =>
          router.push(R.children.DETAIL.path.replace(":id", id))
        }
      />
    </BaseView>
  );
}
