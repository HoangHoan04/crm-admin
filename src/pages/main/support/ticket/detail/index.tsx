import { ROUTES } from "@/common/constants";
import {
  crmOptions,
  enumLabel,
  TICKET_CHANNEL,
  TICKET_PRIORITY,
  TICKET_STATUS,
  TICKET_TYPE,
} from "@/common/enums";
import {
  CannedPicker,
  CrmTag,
  dmyhm,
  InfoItem,
  PromptDialog,
  SlaBar,
  type PromptField,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { ticketHooks, useTicketAction } from "@/hooks/support";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  History,
  Info,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Star,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const R = ROUTES.MAIN.SUPPORT.children.TICKET;
const KIND: Record<string, { label: string; cls: string }> = {
  reply: { label: "Trả lời khách", cls: "border-primary/30 bg-primary/5" },
  customer: { label: "Khách", cls: "border-emerald-500/30 bg-emerald-500/5" },
  internal: {
    label: "Ghi chú nội bộ",
    cls: "border-amber-500/30 bg-amber-500/5",
  },
  auto: { label: "Thư tự động", cls: "border-dashed" },
  system: {
    label: "Hệ thống",
    cls: "border-transparent bg-muted/50 text-muted-foreground",
  },
};
type DialogKey = "assign" | "priority" | "wait" | "resolve" | "reopen" | "csat";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: t, isLoading } = ticketHooks.useDetail(id);
  const act = useTicketAction();
  const { data: employees } = useEmployeeSelectBox();
  const [kind, setKind] = useState<"reply" | "internal" | "customer">("reply");
  const [body, setBody] = useState("");
  const [dialog, setDialog] = useState<DialogKey | null>(null);

  if (isLoading) return <BaseView isLoading />;
  if (!t)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy phiếu
        </div>
      </BaseView>
    );
  const run = (action: string, b?: unknown) =>
    act.mutate({ id: t.id, action, body: b });
  const open = ["new", "in_progress", "waiting_customer"].includes(t.status);

  const dialogs: Record<
    DialogKey,
    {
      title: string;
      description?: string;
      fields: PromptField[];
      onSubmit: (v: any) => Promise<unknown>;
    }
  > = {
    assign: {
      title: "Giao phiếu",
      fields: [
        {
          name: "assigneeEmployeeId",
          label: "Người xử lý",
          type: "select",
          required: true,
          options: (employees as any[]).map((e) => ({
            label: e.label,
            value: e.value,
          })),
          defaultValue: t.assigneeEmployeeId,
        },
      ],
      onSubmit: (v) => run("assign", v),
    },
    priority: {
      title: "Đổi mức ưu tiên",
      description:
        "Hạn được tính lại theo cam kết của mức mới, vẫn tính từ lúc nhận.",
      fields: [
        {
          name: "priority",
          label: "Mức ưu tiên",
          type: "select",
          required: true,
          options: crmOptions.ticketPriority,
          defaultValue: t.priority,
        },
        { name: "reason", label: "Lý do", type: "textarea", required: true },
      ],
      onSubmit: (v) => run("priority", v),
    },
    wait: {
      title: "Chờ khách",
      description:
        "Đồng hồ giải quyết dừng cho tới khi khách phản hồi (QT-45).",
      fields: [
        {
          name: "waitingFor",
          label: "Đang chờ khách việc gì",
          type: "textarea",
          required: true,
        },
      ],
      onSubmit: (v) => run("wait", v),
    },
    resolve: {
      title: "Giải quyết phiếu",
      fields: [
        {
          name: "resolution",
          label: "Cách giải quyết",
          type: "textarea",
          required: true,
        },
        { name: "rootCause", label: "Nguyên nhân gốc", type: "text" },
      ],
      onSubmit: (v) => run("resolve", v),
    },
    reopen: {
      title: "Mở lại phiếu",
      fields: [
        { name: "reason", label: "Lý do", type: "textarea", required: true },
      ],
      onSubmit: (v) => run("reopen", v),
    },
    csat: {
      title: "Ghi nhận đánh giá của khách",
      fields: [
        {
          name: "score",
          label: "Điểm (1–5)",
          type: "select",
          required: true,
          options: [5, 4, 3, 2, 1].map((n) => ({
            label: `${n} sao`,
            value: String(n),
          })),
        },
        { name: "comment", label: "Nhận xét", type: "textarea" },
      ],
      onSubmit: (v) => run("csat", { ...v, score: Number(v.score) }),
    },
  };

  const send = async () => {
    if (!body.trim()) return;
    await run("comments", { kind, body });
    setBody("");
  };

  const tabs = [
    {
      key: "info",
      title: "Trao đổi",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="grid grid-cols-1 gap-6 p-6 xl:grid-cols-3">
          <div className="flex flex-col gap-4 xl:col-span-2">
            <Card>
              <CardContent className="flex flex-col gap-3 p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{t.subject}</h2>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                    {t.code}
                  </span>
                  <CrmTag items={TICKET_STATUS} code={t.status} />
                  <CrmTag items={TICKET_PRIORITY} code={t.priority} />
                  <CrmTag items={TICKET_TYPE} code={t.ticketType} />
                </div>
                {t.status === "waiting_customer" && (
                  <div className="flex items-center gap-2 rounded-md bg-amber-500/10 p-2 text-sm text-amber-700">
                    <Pause className="size-4" /> Đang chờ khách: {t.waitingFor}
                  </div>
                )}
                {t.description && (
                  <p className="whitespace-pre-line text-sm">{t.description}</p>
                )}
                <div className="flex flex-wrap gap-2">
                  {open && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDialog("assign")}
                    >
                      <UserPlus className="size-3.5" /> Giao
                    </Button>
                  )}
                  {open && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDialog("priority")}
                    >
                      Đổi ưu tiên
                    </Button>
                  )}
                  {["new", "in_progress"].includes(t.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDialog("wait")}
                    >
                      <Pause className="size-3.5" /> Chờ khách
                    </Button>
                  )}
                  {t.status === "waiting_customer" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => run("resume")}
                    >
                      <Play className="size-3.5" /> Tiếp tục
                    </Button>
                  )}
                  {open && (
                    <Button size="sm" onClick={() => setDialog("resolve")}>
                      <CheckCircle2 className="size-3.5" /> Giải quyết
                    </Button>
                  )}
                  {t.status === "resolved" && (
                    <Button size="sm" onClick={() => run("close")}>
                      <Lock className="size-3.5" /> Đóng phiếu
                    </Button>
                  )}
                  {["resolved", "closed"].includes(t.status) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDialog("csat")}
                    >
                      <Star className="size-3.5" /> Đánh giá
                    </Button>
                  )}
                  {["resolved", "closed"].includes(t.status) &&
                    (t.canReopen ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDialog("reopen")}
                      >
                        <RotateCcw className="size-3.5" /> Mở lại
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          navigate(
                            `${R.children.ADD.path}?customerId=${t.customerId}&parentTicketId=${t.id}&subject=${encodeURIComponent(t.subject)}`,
                          )
                        }
                      >
                        <RotateCcw className="size-3.5" /> Tạo phiếu mới liên
                        kết
                      </Button>
                    ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(-1)}
                  >
                    <ArrowLeft className="size-3.5" /> Quay lại
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Trao đổi</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {(t.comments ?? []).map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-lg border p-3 text-sm ${KIND[c.kind]?.cls ?? ""}`}
                  >
                    <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                      <span>
                        <b>{KIND[c.kind]?.label}</b> · {c.authorName}
                      </span>
                      <span>{dmyhm(c.createdDate)}</span>
                    </div>
                    <div className="whitespace-pre-line">{c.body}</div>
                  </div>
                ))}
                {t.status !== "closed" && (
                  <div className="flex flex-col gap-2 border-t pt-3">
                    <div className="flex gap-2">
                      {(["reply", "internal", "customer"] as const).map((k) => (
                        <Button
                          key={k}
                          size="sm"
                          variant={kind === k ? "default" : "outline"}
                          onClick={() => setKind(k)}
                        >
                          {k === "reply"
                            ? "Trả lời khách"
                            : k === "internal"
                              ? "Ghi chú nội bộ"
                              : "Ghi lời khách"}
                        </Button>
                      ))}
                    </div>
                    <Textarea
                      rows={3}
                      value={body}
                      placeholder={
                        kind === "reply"
                          ? "Nội dung gửi khách — tính là phản hồi"
                          : kind === "internal"
                            ? "Chỉ nội bộ thấy"
                            : "Nội dung khách vừa báo (qua điện thoại…)"
                      }
                      onChange={(e) => setBody(e.target.value)}
                    />
                    <div className="flex justify-between">
                      <CannedPicker
                        onPick={(t) => setBody(body ? `${body}\n${t}` : t)}
                      />
                      <Button
                        size="sm"
                        disabled={!body.trim() || act.isLoading}
                        onClick={send}
                      >
                        Gửi
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Cam kết ({t.slaPolicy?.name})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <SlaBar title="Phản hồi đầu tiên" info={t.sla?.firstResponse} />
                <div className="text-xs text-muted-foreground">
                  Hạn {dmyhm(t.firstResponseDueAt)}
                  {t.firstRespondedAt
                    ? ` · phản hồi lúc ${dmyhm(t.firstRespondedAt)}`
                    : ""}
                </div>
                <SlaBar title="Giải quyết" info={t.sla?.resolution} />
                <div className="text-xs text-muted-foreground">
                  Hạn {dmyhm(t.resolutionDueAt)}
                  {t.pausedMinutes
                    ? ` (đã cộng ${t.pausedMinutes} phút chờ khách)`
                    : ""}
                  {t.resolvedAt ? ` · xong lúc ${dmyhm(t.resolvedAt)}` : ""}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="grid grid-cols-2 gap-4 p-6">
                <InfoItem
                  label="Khách hàng"
                  value={
                    <button
                      className="text-left hover:underline"
                      onClick={() =>
                        navigate(
                          ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path.replace(
                            ":id",
                            t.customerId,
                          ),
                        )
                      }
                    >
                      {t.customer?.name}
                    </button>
                  }
                />
                <InfoItem label="Liên hệ" value={t.contact?.fullName ?? "—"} />
                <InfoItem
                  label="Kênh"
                  value={enumLabel(TICKET_CHANNEL, t.channel)}
                />
                <InfoItem
                  label="Người xử lý"
                  value={t.assignee?.fullName ?? "Chưa giao"}
                />
                <InfoItem label="Nhận lúc" value={dmyhm(t.createdDate)} />
                <InfoItem label="Đơn hàng" value={t.salesOrder?.code ?? "—"} />
                <InfoItem
                  label="Sản phẩm"
                  value={
                    t.product ? `${t.product.code} – ${t.product.name}` : "—"
                  }
                />
                <InfoItem label="Sê-ri" value={t.serialNo || "—"} />
                {t.reopenCount > 0 && (
                  <InfoItem label="Số lần mở lại" value={t.reopenCount} />
                )}
                {t.csatScore && (
                  <InfoItem
                    label="Đánh giá"
                    value={`${t.csatScore}/5${t.csatComment ? ` – ${t.csatComment}` : ""}`}
                  />
                )}
                {t.resolution && (
                  <InfoItem
                    label="Cách giải quyết"
                    value={t.resolution}
                    className="col-span-2"
                  />
                )}
                {t.rootCause && (
                  <InfoItem
                    label="Nguyên nhân"
                    value={t.rootCause}
                    className="col-span-2"
                  />
                )}
              </CardContent>
            </Card>
            {(t.parent || !!t.children?.length) && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Phiếu liên kết</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 text-sm">
                  {[
                    ...(t.parent ? [{ ...t.parent, rel: "Phiếu trước" }] : []),
                    ...(t.children ?? []).map((c) => ({
                      ...c,
                      rel: "Phiếu sau",
                    })),
                  ].map((x) => (
                    <button
                      key={x.id}
                      className="flex justify-between rounded-md border p-2 text-left hover:border-primary"
                      onClick={() =>
                        navigate(R.children.DETAIL.path.replace(":id", x.id))
                      }
                    >
                      <span>
                        {x.rel}: {x.code} – {x.subject}
                      </span>
                      <CrmTag items={TICKET_STATUS} code={x.status} />
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
            {!!t.pauses?.length && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-1 text-base">
                    <Clock className="size-4" /> Khoảng chờ khách
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-1 text-xs">
                  {t.pauses.map((p) => (
                    <div key={p.id}>
                      {dmyhm(p.pausedAt)} →{" "}
                      {p.resumedAt ? dmyhm(p.resumedAt) : "đang chờ"} ·{" "}
                      {p.reason}
                      {p.resumedAt
                        ? ` (${p.businessMinutes} phút làm việc)`
                        : ""}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="TicketEntity"
          entityId={t.id}
          title={`Lịch sử: ${t.code}`}
        />
      ),
    },
  ];

  const d = dialog ? dialogs[dialog] : null;
  return (
    <>
      <BaseView tabs={tabs} />
      <PromptDialog
        open={Boolean(d)}
        onOpenChange={(o) => !o && setDialog(null)}
        title={d?.title ?? ""}
        description={d?.description}
        fields={d?.fields ?? []}
        onSubmit={(v) => d!.onSubmit(v)}
      />
    </>
  );
}
