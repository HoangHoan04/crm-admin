import { ROUTES } from "@/common/constants";
import {
  enumLabel,
  FORECAST_CATEGORY,
  OPPORTUNITY_STATUS,
  OPPORTUNITY_TYPE,
} from "@/common/enums";
import {
  CrmTag,
  dmy,
  dmyhm,
  CustomFieldsCard,
  InfoItem,
  money,
  percent,
  PromptDialog,
  type PromptField,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReasonOptions, useSalesStageOptions } from "@/hooks/catalog";
import { opportunityHooks, useOpportunityActions } from "@/hooks/opportunity";
import { quotationHooks } from "@/hooks/sales";
import { QUOTATION_STATUS } from "@/common/enums";
import {
  ArrowLeft,
  CalendarClock,
  Edit,
  FilePlus2,
  History,
  Info,
  RotateCcw,
  Trash2,
  Trophy,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const R = ROUTES.MAIN.SALES.children.OPPORTUNITY;
type DialogKey = "stage" | "closeDate" | "won" | "lost" | "reopen";

export default function DetailOpportunityPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = opportunityHooks.useDetail(id);
  const { onRemove } = opportunityHooks.useRemove(() => navigate(R.path));
  const { data: stages } = useSalesStageOptions();
  const { data: lostReasons } = useReasonOptions("opportunity_lost");
  const a = useOpportunityActions();
  const [dialog, setDialog] = useState<DialogKey | null>(null);
  const quotes = quotationHooks.usePagination(
    id ? { skip: 0, take: 20, where: { opportunityId: id } } : undefined,
  );

  if (isLoading) return <BaseView isLoading />;
  if (!data)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy cơ hội
        </div>
      </BaseView>
    );

  const open = data.status === "open";
  const openStages = stages
    .filter((s) => s.stageType === "open")
    .sort((x, y) => x.stageOrder - y.stageOrder);
  const stageName = (sid?: string) =>
    stages.find((s) => s.value === sid)?.label ?? "—";
  const currentOrder =
    stages.find((s) => s.value === data.salesStageId)?.stageOrder ?? 0;

  const dialogs: Record<
    DialogKey,
    {
      title: string;
      description?: string;
      fields: PromptField[];
      submit: (v: any) => Promise<unknown>;
      destructive?: boolean;
      submitText?: string;
    }
  > = {
    stage: {
      title: "Chuyển giai đoạn",
      description: "Xác suất lấy theo giai đoạn mới và được ghi vào lịch sử.",
      fields: [
        {
          name: "salesStageId",
          label: "Giai đoạn",
          type: "select",
          required: true,
          options: openStages
            .filter((s) => s.value !== data.salesStageId)
            .map((s) => ({ label: s.label, value: s.value })),
        },
        { name: "note", label: "Ghi chú", type: "textarea" },
      ],
      submit: (v) => a.changeStage.mutate({ id: data.id, ...v }),
    },
    closeDate: {
      title: "Đổi ngày dự kiến chốt",
      description: `Đã đổi ${data.closeDateChangeCount} lần. Mỗi lần đổi phải ghi lý do.`,
      fields: [
        {
          name: "expectedCloseDate",
          label: "Ngày mới",
          type: "date",
          required: true,
          defaultValue: data.expectedCloseDate,
        },
        { name: "reason", label: "Lý do", type: "textarea", required: true },
      ],
      submit: (v) => a.changeCloseDate.mutate({ id: data.id, ...v }),
    },
    won: {
      title: "Chốt thắng",
      fields: [
        {
          name: "amount",
          label: "Giá trị chốt (₫)",
          type: "number",
          defaultValue: Number(data.amount),
        },
        { name: "note", label: "Ghi chú", type: "textarea" },
      ],
      submit: (v) => a.won.mutate({ id: data.id, ...v }),
      submitText: "Chốt thắng",
    },
    lost: {
      title: "Chốt thua",
      destructive: true,
      submitText: "Chốt thua",
      fields: [
        {
          name: "reasonId",
          label: "Lý do thua",
          type: "select",
          required: true,
          options: lostReasons.map((r) => ({ label: r.label, value: r.value })),
        },
        {
          name: "competitor",
          label: "Đối thủ",
          type: "text",
          defaultValue: data.competitor,
        },
        { name: "note", label: "Ghi chú", type: "textarea" },
      ],
      submit: (v) => a.lost.mutate({ id: data.id, ...v }),
    },
    reopen: {
      title: "Mở lại cơ hội",
      fields: [
        {
          name: "salesStageId",
          label: "Giai đoạn",
          type: "select",
          required: true,
          options: openStages.map((s) => ({ label: s.label, value: s.value })),
        },
        { name: "reason", label: "Lý do", type: "textarea", required: true },
      ],
      submit: (v) => a.reopen.mutate({ id: data.id, ...v }),
    },
  };

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{data.name}</h2>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                    {data.code}
                  </span>
                  <CrmTag items={OPPORTUNITY_STATUS} code={data.status} />
                  <CrmTag
                    items={FORECAST_CATEGORY}
                    code={data.forecastCategory}
                  />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  <button
                    className="hover:underline"
                    onClick={() =>
                      navigate(
                        ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path.replace(
                          ":id",
                          data.customerId,
                        ),
                      )
                    }
                  >
                    {data.customer?.name}
                  </button>{" "}
                  · Phụ trách: {data.ownerEmployee?.fullName ?? "—"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {open && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(R.children.EDIT.path.replace(":id", data.id))
                    }
                  >
                    <Edit className="size-3.5" /> Sửa
                  </Button>
                )}
                {open && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("stage")}
                  >
                    Chuyển giai đoạn
                  </Button>
                )}
                {open && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("closeDate")}
                  >
                    <CalendarClock className="size-3.5" /> Đổi ngày chốt
                  </Button>
                )}
                {open && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(
                        `${ROUTES.MAIN.SALES.children.QUOTATION.children.ADD.path}?opportunityId=${data.id}`,
                      )
                    }
                  >
                    <FilePlus2 className="size-3.5" /> Tạo báo giá
                  </Button>
                )}
                {open && (
                  <Button size="sm" onClick={() => setDialog("won")}>
                    <Trophy className="size-3.5" /> Chốt thắng
                  </Button>
                )}
                {open && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDialog("lost")}
                  >
                    <XCircle className="size-3.5" /> Chốt thua
                  </Button>
                )}
                {!open && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("reopen")}
                  >
                    <RotateCcw className="size-3.5" /> Mở lại
                  </Button>
                )}
                {data.status !== "won" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(data.id)}
                  >
                    <Trash2 className="size-3.5" /> Xóa
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft className="size-3.5" /> Quay lại
                </Button>
              </div>
            </CardContent>
          </Card>

          {open && (
            <div className="flex overflow-x-auto rounded-lg border">
              {openStages.map((s) => (
                <div
                  key={s.value}
                  className={`flex-1 whitespace-nowrap px-4 py-2 text-center text-xs font-semibold ${s.stageOrder <= currentOrder ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {s.name ?? s.label}
                </div>
              ))}
            </div>
          )}

          <Card>
            <CardContent className="grid grid-cols-2 gap-5 p-6 md:grid-cols-4">
              <InfoItem label="Giá trị" value={money(data.amount)} />
              <InfoItem label="Xác suất" value={percent(data.probability)} />
              <InfoItem label="Gia quyền" value={money(data.weightedAmount)} />
              <InfoItem
                label="Dự kiến chốt"
                value={
                  <>
                    {dmy(data.expectedCloseDate)}
                    {data.closeDateChangeCount > 0 && (
                      <span className="ml-1 text-xs text-amber-600">
                        (đã lùi {data.closeDateChangeCount} lần)
                      </span>
                    )}
                  </>
                }
              />
              <InfoItem
                label="Giai đoạn"
                value={data.salesStage?.name ?? "—"}
              />
              <InfoItem
                label="Loại"
                value={enumLabel(OPPORTUNITY_TYPE, data.opportunityType)}
              />
              <InfoItem
                label="Người liên hệ"
                value={data.contact?.fullName ?? "—"}
              />
              <InfoItem label="Đối thủ" value={data.competitor || "—"} />
              <InfoItem
                label="Bước tiếp theo"
                value={
                  data.nextStep
                    ? `${data.nextStep} (${dmy(data.nextStepDate)})`
                    : "—"
                }
                className="col-span-2"
              />
              {data.status === "lost" && (
                <InfoItem
                  label="Lý do thua"
                  value={data.lostReason?.name ?? "—"}
                />
              )}
              {data.closedAt && (
                <InfoItem label="Đóng lúc" value={dmyhm(data.closedAt)} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Báo giá ({quotes.total})
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {quotes.data.map((q) => (
                <button
                  key={q.id}
                  className="flex items-center justify-between rounded-md border p-2 text-left text-sm hover:border-primary"
                  onClick={() =>
                    navigate(
                      ROUTES.MAIN.SALES.children.QUOTATION.children.DETAIL.path.replace(
                        ":id",
                        q.id,
                      ),
                    )
                  }
                >
                  <span>
                    {q.code} lần {q.revision} · hiệu lực đến {dmy(q.validUntil)}
                  </span>
                  <span className="flex items-center gap-2">
                    {money(q.grandTotal)}{" "}
                    <CrmTag items={QUOTATION_STATUS} code={q.status} />
                  </span>
                </button>
              ))}
              {!quotes.data.length && (
                <p className="text-sm text-muted-foreground">
                  Chưa có báo giá.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lịch sử giai đoạn</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative ml-2 border-l">
                {(data.stageLogs ?? []).map((l) => (
                  <li key={l.id} className="mb-4 ml-4">
                    <span className="absolute -left-1.5 mt-1.5 size-3 rounded-full border bg-primary" />
                    <div className="text-sm font-semibold">
                      {l.fromStageId ? `${stageName(l.fromStageId)} → ` : ""}
                      {stageName(l.toStageId)}{" "}
                      <span className="font-normal text-muted-foreground">
                        ({percent(l.probability)}, {money(l.amount)})
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {dmyhm(l.changedAt)}
                      {l.note ? ` · ${l.note}` : ""}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
          <CustomFieldsCard path="opportunities" id={id!} />
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="OpportunityEntity"
          entityId={data.id}
          title={`Lịch sử: ${data.code}`}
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
        destructive={d?.destructive}
        submitText={d?.submitText}
        onSubmit={(v) => d!.submit(v)}
      />
    </>
  );
}
