import { TICKET_STATUS, TICKET_TYPE } from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
} from "@/components/crm";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { Eye, Plus, Star } from "lucide-react";
import { useState } from "react";
import { CUSTOMER_PORTAL } from "./_tabs";

const EP = `${CUSTOMER_PORTAL}/tickets`;
/** Trạng thái gọi theo góc nhìn của khách. */
const STATUS = {
  ...TICKET_STATUS,
  new: { ...TICKET_STATUS.new, name: "Đã tiếp nhận" },
  waiting_customer: {
    ...TICKET_STATUS.waiting_customer,
    name: "Chờ bạn phản hồi",
  },
};
const TYPES = ["question", "warranty", "technical", "return", "complaint"].map(
  (k) => ({ value: k, label: TICKET_TYPE[k].name }),
);

export default function SupportTab({
  warrantyId,
  onUsed,
}: {
  warrantyId?: string;
  onUsed: () => void;
}) {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const q = usePaged<any>(`${EP}/pagination`, page);
  const [adding, setAdding] = useState(!!warrantyId);
  const [open, setOpen] = useState<string | null>(null);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 120 },
    { field: "subject", header: "Nội dung", width: 260 },
    {
      field: "ticketType",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={TICKET_TYPE} code={r.ticketType} />,
    },
    {
      field: "createdDate",
      header: "Gửi lúc",
      width: 150,
      body: (r) => dmyhm(r.createdDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 160,
      body: (r) => <CrmTag items={STATUS} code={r.status} />,
    },
  ];
  return (
    <div className="flex flex-col gap-3">
      <Button className="self-start" onClick={() => setAdding(true)}>
        <Plus className="size-4" /> Gửi yêu cầu
      </Button>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        actions={[
          {
            key: "view",
            tooltip: "Xem trao đổi",
            icon: <Eye className="size-4" />,
            onClick: (r) => setOpen(r.id),
          },
        ]}
        page={page}
        onPage={setPage}
        emptyText="Bạn chưa gửi yêu cầu nào"
      />
      {adding && (
        <NewTicket
          warrantyId={warrantyId}
          onClose={() => {
            setAdding(false);
            onUsed();
          }}
        />
      )}
      {open && <Conversation id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function NewTicket({
  warrantyId,
  onClose,
}: {
  warrantyId?: string;
  onClose: () => void;
}) {
  const act = useAct([[`${EP}/pagination`]]);
  const orders = usePaged<any>(`${CUSTOMER_PORTAL}/orders/pagination`, {
    skip: 0,
    take: 50,
  });
  const goods = usePaged<any>(`${CUSTOMER_PORTAL}/warranties/pagination`, {
    skip: 0,
    take: 100,
  });
  const [f, setF] = useState({
    ticketType: warrantyId ? "warranty" : "question",
    subject: "",
    description: "",
    salesOrderId: "",
    warrantyId: warrantyId ?? "",
  });
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Gửi yêu cầu"
      submitText="Gửi"
      disabled={!f.ticketType || !f.subject.trim() || !f.description.trim()}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: EP,
          body: {
            ticketType: f.ticketType,
            subject: f.subject.trim(),
            description: f.description.trim(),
            salesOrderId: f.salesOrderId || undefined,
            warrantyId: f.warrantyId || undefined,
          },
        })
      }
    >
      <Field label="Loại yêu cầu" required>
        <NativeSelect
          value={f.ticketType}
          onChange={(ticketType) => setF({ ...f, ticketType })}
          options={TYPES}
        />
      </Field>
      <Field label="Tiêu đề" required>
        <Input
          maxLength={255}
          value={f.subject}
          onChange={(e) => setF({ ...f, subject: e.target.value })}
        />
      </Field>
      <Field label="Mô tả" required>
        <Textarea
          rows={4}
          maxLength={5000}
          value={f.description}
          onChange={(e) => setF({ ...f, description: e.target.value })}
        />
      </Field>
      {goods.data.length > 0 && (
        <Field label="Sản phẩm đang bảo hành">
          <NativeSelect
            value={f.warrantyId}
            onChange={(id) => setF({ ...f, warrantyId: id })}
            placeholder="Không chọn"
            options={goods.data.map((w) => ({
              value: w.id,
              label: `${w.productName} (${w.serialNo})`,
            }))}
          />
        </Field>
      )}
      {orders.data.length > 0 && (
        <Field label="Đơn hàng liên quan">
          <NativeSelect
            value={f.salesOrderId}
            onChange={(id) => setF({ ...f, salesOrderId: id })}
            placeholder="Không chọn"
            options={orders.data.map((o) => ({ value: o.id, label: o.code }))}
          />
        </Field>
      )}
    </FormDialog>
  );
}

function Conversation({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const act = useAct([[`${EP}/${id}`], [`${EP}/pagination`]]);
  const [body, setBody] = useState("");
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const t = data?.data;
  const done = t && ["resolved", "closed"].includes(t.status);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      wide
      title={t ? `${t.code}: ${t.subject}` : "Yêu cầu"}
    >
      {t && (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <CrmTag items={STATUS} code={t.status} />
            {t.status === "waiting_customer" && t.waitingFor && (
              <span>Công ty đang chờ bạn: {t.waitingFor}</span>
            )}
          </div>
          <Bubble mine who="Bạn" at={t.createdDate} text={t.description} />
          {t.comments.map((c: any) => (
            <Bubble
              key={c.id}
              mine={c.kind === "customer"}
              who={
                c.kind === "customer"
                  ? "Bạn"
                  : c.kind === "auto"
                    ? "Tin tự động"
                    : (c.authorName ?? "Nhân viên")
              }
              at={c.createdDate}
              text={c.body}
            />
          ))}
          {done && !t.csatScore && (
            <div className="flex flex-col gap-2 rounded-md border p-3 text-sm">
              <b>Bạn hài lòng với cách xử lý không?</b>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} sao`}
                    aria-pressed={score === n}
                    onClick={() => setScore(n)}
                  >
                    <Star
                      className={`size-6 ${n <= score ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`}
                    />
                  </button>
                ))}
              </div>
              <Input
                maxLength={500}
                placeholder="Góp ý thêm (không bắt buộc)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button
                className="self-start"
                size="sm"
                disabled={!score || act.isLoading}
                onClick={() =>
                  act
                    .mutate({
                      method: "post",
                      url: `${EP}/${id}/csat`,
                      body: { score, comment: comment.trim() || undefined },
                    })
                    .catch(() => {})
                }
              >
                Gửi đánh giá
              </Button>
            </div>
          )}
          {t.csatScore && (
            <p className="text-sm">Bạn đã đánh giá {t.csatScore}/5.</p>
          )}
          <Textarea
            rows={3}
            maxLength={5000}
            aria-label="Nội dung trả lời"
            placeholder={
              done
                ? "Vẫn chưa xong? Viết thêm để mở lại yêu cầu"
                : "Viết trả lời"
            }
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <Button
            className="self-end"
            disabled={!body.trim() || act.isLoading}
            onClick={() =>
              act
                .mutate({
                  method: "post",
                  url: `${EP}/${id}/replies`,
                  body: { body: body.trim() },
                })
                .then(() => setBody(""))
                .catch(() => {})
            }
          >
            Gửi
          </Button>
        </>
      )}
    </FormDialog>
  );
}

function Bubble({
  mine,
  who,
  at,
  text,
}: {
  mine?: boolean;
  who: string;
  at: string;
  text?: string;
}) {
  return (
    <div
      className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${mine ? "self-end bg-primary/10" : "self-start bg-muted"}`}
    >
      <div className="text-xs text-muted-foreground">
        {who}, {dmyhm(at)}
      </div>
      <div className="whitespace-pre-wrap break-words">{text}</div>
    </div>
  );
}
