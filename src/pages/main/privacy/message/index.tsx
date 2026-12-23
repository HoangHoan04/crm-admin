import {
  BLOCK_REASON,
  MESSAGE_STATUS,
  MSG_CHANNEL,
  opts,
  PURPOSE,
  SUBJECT_TYPE,
} from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAct, usePaged } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Send } from "lucide-react";
import { useEffect, useState } from "react";

const EP = API_ENDPOINTS.MESSAGE;

export default function MessageLogPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [where, setWhere] = useState<Record<string, string>>({});
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where,
  });
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<"customer" | "lead">("customer");
  const [who, setWho] = useState<{ id: string; name: string } | null>(null);
  const [f, setF] = useState({
    channel: "sms",
    purpose: "marketing",
    body: "",
  });
  const [check, setCheck] = useState<any>(null);
  const act = useAct([[EP.PAGINATION]]);
  useEffect(() => {
    setCheck(null);
    if (!who) return;
    rootApiService
      .post<any>(EP.CHECK, {
        subjectType: type,
        subjectId: who.id,
        channel: f.channel,
        purpose: f.purpose,
      })
      .then((r) => setCheck(r.data))
      .catch(() => setCheck(null));
  }, [who, type, f.channel, f.purpose]);

  const columns: TableColumn<any>[] = [
    {
      field: "sentAt",
      header: "Lúc",
      width: 150,
      body: (r) => dmyhm(r.sentAt),
    },
    {
      field: "channel",
      header: "Kênh",
      width: 120,
      body: (r) => <CrmTag items={MSG_CHANNEL} code={r.channel} />,
    },
    {
      field: "purpose",
      header: "Mục đích",
      width: 140,
      body: (r) => <CrmTag items={PURPOSE} code={r.purpose} />,
    },
    {
      field: "subjectType",
      header: "Người nhận",
      width: 120,
      body: (r) => <CrmTag items={SUBJECT_TYPE} code={r.subjectType} />,
    },
    {
      field: "address",
      header: "Địa chỉ",
      width: 170,
      body: (r) => r.address ?? "—",
    },
    {
      field: "status",
      header: "Kết quả",
      width: 110,
      body: (r) => <CrmTag items={MESSAGE_STATUS} code={r.status} />,
    },
    {
      field: "blockReason",
      header: "Lý do chặn",
      width: 200,
      body: (r) =>
        r.blockReason ? (
          <CrmTag items={BLOCK_REASON} code={r.blockReason} />
        ) : (
          "—"
        ),
    },
    { field: "body", header: "Nội dung", width: 320 },
  ];

  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        toolbar={
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                setWho(null);
                setF({ channel: "sms", purpose: "marketing", body: "" });
                setOpen(true);
              }}
            >
              <Send className="size-3.5" /> Gửi tin
            </Button>
            <NativeSelect
              value={where.status}
              onChange={(v) => setWhere({ ...where, status: v })}
              options={opts(MESSAGE_STATUS)}
              placeholder="Mọi kết quả"
            />
            <NativeSelect
              value={where.channel}
              onChange={(v) => setWhere({ ...where, channel: v })}
              options={opts(MSG_CHANNEL)}
              placeholder="Mọi kênh"
            />
          </div>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Gửi một tin"
        description="Hệ thống kiểm tra đồng ý, danh sách không quảng cáo, khiếu nại, khung giờ và số tin 24 giờ trước khi gửi."
        submitText="Gửi"
        disabled={!who || !f.body.trim() || (check && !check.allowed)}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.SEND,
            body: { subjectType: type, subjectId: who!.id, ...f },
          })
        }
      >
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
        <Field label="Người nhận" required>
          <SubjectPicker type={type} value={who} onChange={setWho} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kênh">
            <NativeSelect
              value={f.channel}
              onChange={(v) => setF({ ...f, channel: v || "sms" })}
              options={opts(MSG_CHANNEL)}
              placeholder="SMS"
            />
          </Field>
          <Field label="Mục đích">
            <NativeSelect
              value={f.purpose}
              onChange={(v) => setF({ ...f, purpose: v || "marketing" })}
              options={opts(PURPOSE)}
              placeholder="Quảng cáo"
            />
          </Field>
        </div>
        {check && (
          <div
            className={`rounded-md p-3 text-sm ${check.allowed ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}
          >
            {check.allowed
              ? "Được gửi"
              : `Không gửi được: ${BLOCK_REASON[check.reason]?.name ?? check.reason}`}{" "}
            · gửi tới {check.address ?? "—"}
            {check.maxPer24h != null &&
              ` · đã gửi ${check.sentLast24h}/${check.maxPer24h} tin trong 24 giờ`}
          </div>
        )}
        <Field label="Nội dung" required>
          <Textarea
            rows={4}
            value={f.body}
            onChange={(e) => setF({ ...f, body: e.target.value })}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
