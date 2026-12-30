import { ROUTES } from "@/common/constants";
import { LEAD_RATING, LEAD_SIGNAL, LEAD_STATUS } from "@/common/enums";
import {
  CrmTag,
  dmy,
  dmyhm,
  DuplicateAlert,
  CustomFieldsCard,
  InfoItem,
  money,
  PromptDialog,
  type PromptField,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReasonOptions, useSalesStageOptions } from "@/hooks/catalog";
import { useCustomerOptions } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { leadHooks, useLeadActions } from "@/hooks/lead";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Ban,
  CheckCheck,
  Clock,
  Edit,
  History,
  Info,
  PhoneCall,
  Repeat,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { isOverdue } from "..";
import { BANT } from "../Qualify";

const R = ROUTES.MAIN.SALES.children.LEAD;
type DialogKey = "assign" | "nurture" | "disqualify" | "convert";

export default function DetailLeadPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = leadHooks.useDetail(id);
  const { onRemove } = leadHooks.useRemove(() => navigate(R.path));
  const actions = useLeadActions();
  const [dialog, setDialog] = useState<DialogKey | null>(null);
  const { data: employees } = useEmployeeSelectBox();
  const { data: reasons } = useReasonOptions("lead_disqualify");
  const { data: stages } = useSalesStageOptions();
  const { data: customers } = useCustomerOptions();

  if (isLoading) return <BaseView isLoading />;
  if (!data)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy tiềm năng
        </div>
      </BaseView>
    );

  const closed = data.status === "converted";
  const can = (to: string) => {
    const map: Record<string, string[]> = {
      new: ["contacted", "qualified", "nurturing", "disqualified", "converted"],
      contacted: ["qualified", "nurturing", "disqualified", "converted"],
      qualified: ["nurturing", "disqualified", "converted"],
      nurturing: ["contacted", "qualified", "disqualified", "converted"],
      disqualified: ["contacted"],
      converted: [],
    };
    return map[data.status]?.includes(to);
  };

  const convertFields: PromptField[] = [
    {
      name: "existingCustomerId",
      label: "Gắn vào khách hàng có sẵn",
      type: "select",
      placeholder: "— Tạo khách hàng mới từ tiềm năng —",
      options: customers.map((c) => ({ label: c.label, value: c.value })),
      hint: data.companyName
        ? `Khách mới sẽ lấy tên "${data.companyName}"`
        : `Khách mới là cá nhân "${data.fullName}"`,
    },
    {
      name: "createOpportunity",
      label: "Tạo cơ hội bán hàng",
      type: "checkbox",
      defaultValue: true,
    },
    {
      name: "oppName",
      label: "Tên cơ hội",
      type: "text",
      placeholder: data.need?.slice(0, 80) || data.fullName,
    },
    {
      name: "salesStageId",
      label: "Giai đoạn",
      type: "select",
      placeholder: "Giai đoạn mở đầu tiên",
      options: stages
        .filter((s) => s.stageType === "open")
        .map((s) => ({ label: s.label, value: s.value })),
    },
    {
      name: "amount",
      label: "Giá trị (₫)",
      type: "number",
      defaultValue: data.expectedAmount ? Number(data.expectedAmount) : "",
    },
    {
      name: "expectedCloseDate",
      label: "Ngày dự kiến chốt",
      type: "date",
      defaultValue: dayjs().add(30, "day").format("YYYY-MM-DD"),
    },
  ];

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          {!closed && <DuplicateAlert items={data.duplicates} />}
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{data.fullName}</h2>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                    {data.code}
                  </span>
                  <CrmTag items={LEAD_STATUS} code={data.status} />
                  <CrmTag items={LEAD_RATING} code={data.rating} />
                  {isOverdue(data) && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-red-600">
                      <Clock className="size-3.5" /> Quá hạn liên hệ
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {data.companyName || "Cá nhân"} · Phụ trách:{" "}
                  {data.ownerEmployee?.fullName ?? "chưa giao"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!closed && (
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
                {!closed && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("assign")}
                  >
                    <UserPlus className="size-3.5" /> Giao
                  </Button>
                )}
                {can("contacted") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => actions.contacted.mutate(data.id)}
                  >
                    <PhoneCall className="size-3.5" /> Đã liên hệ
                  </Button>
                )}
                {can("qualified") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => actions.qualify.mutate(data.id)}
                  >
                    <CheckCheck className="size-3.5" /> Đủ điều kiện
                  </Button>
                )}
                {can("nurturing") && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog("nurture")}
                  >
                    <Clock className="size-3.5" /> Nuôi dưỡng
                  </Button>
                )}
                {can("disqualified") && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDialog("disqualify")}
                  >
                    <Ban className="size-3.5" /> Loại
                  </Button>
                )}
                {can("converted") && (
                  <Button size="sm" onClick={() => setDialog("convert")}>
                    <Repeat className="size-3.5" /> Chuyển đổi
                  </Button>
                )}
                {!closed && (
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
          {closed && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Kết quả chuyển đổi ({dmyhm(data.convertedAt)})
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {data.convertedCustomerId && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(
                        ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path.replace(
                          ":id",
                          data.convertedCustomerId!,
                        ),
                      )
                    }
                  >
                    Xem khách hàng
                  </Button>
                )}
                {data.convertedOpportunityId && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(
                        ROUTES.MAIN.SALES.children.OPPORTUNITY.children.DETAIL.path.replace(
                          ":id",
                          data.convertedOpportunityId!,
                        ),
                      )
                    }
                  >
                    Xem cơ hội
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Chi tiết</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <InfoItem label="Điện thoại" value={data.phone || "—"} />
              <InfoItem label="Email" value={data.email || "—"} />
              <InfoItem label="Chức danh" value={data.jobTitle || "—"} />
              <InfoItem label="Mã số thuế" value={data.taxCode || "—"} />
              <InfoItem label="Nguồn" value={data.leadSource?.name ?? "—"} />
              <InfoItem
                label="Giá trị dự kiến"
                value={money(data.expectedAmount)}
              />
              <InfoItem label="Điểm" value={data.score} />
              <InfoItem
                label="Dấu hiệu"
                className="md:col-span-2"
                value={
                  data.signals
                    ?.map((s) => LEAD_SIGNAL[s]?.name ?? s)
                    .join(", ") || "—"
                }
              />
              {BANT.filter(([k]) => data.bant?.[k]).map(([k, label]) => (
                <InfoItem key={k} label={label} value={data.bant?.[k]} />
              ))}
              <InfoItem
                label="Hạn liên hệ lần đầu"
                value={dmyhm(data.firstContactDueAt)}
              />
              <InfoItem
                label="Liên hệ lần đầu lúc"
                value={dmyhm(data.firstContactedAt)}
              />
              {data.status === "nurturing" && (
                <InfoItem label="Hẹn lại" value={dmy(data.nurtureUntil)} />
              )}
              {data.status === "disqualified" && (
                <InfoItem
                  label="Lý do loại"
                  value={data.disqualifyReason?.name ?? "—"}
                />
              )}
              <InfoItem
                label="Nhu cầu"
                value={data.need || "—"}
                className="md:col-span-3"
              />
            </CardContent>
          </Card>
          <CustomFieldsCard path="leads" id={id!} />
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="LeadEntity"
          entityId={data.id}
          title={`Lịch sử: ${data.code}`}
        />
      ),
    },
  ];

  const close = (o: boolean) => !o && setDialog(null);
  return (
    <>
      <BaseView tabs={tabs} />
      <PromptDialog
        open={dialog === "assign"}
        onOpenChange={close}
        title="Giao tiềm năng"
        description="Nếu chưa liên hệ, hạn liên hệ lần đầu sẽ được tính lại từ bây giờ."
        fields={[
          {
            name: "ownerEmployeeId",
            label: "Nhân viên",
            type: "select",
            required: true,
            options: (employees as any[]).map((e) => ({
              label: e.label,
              value: e.value,
            })),
          },
        ]}
        onSubmit={(v) =>
          actions.assign.mutate({
            id: data.id,
            ownerEmployeeId: v.ownerEmployeeId,
          })
        }
      />
      <PromptDialog
        open={dialog === "nurture"}
        onOpenChange={close}
        title="Chuyển sang nuôi dưỡng"
        fields={[
          {
            name: "nurtureUntil",
            label: "Hẹn liên hệ lại vào",
            type: "date",
            required: true,
            defaultValue: dayjs().add(30, "day").format("YYYY-MM-DD"),
          },
        ]}
        onSubmit={(v) =>
          actions.nurture.mutate({ id: data.id, nurtureUntil: v.nurtureUntil })
        }
      />
      <PromptDialog
        open={dialog === "disqualify"}
        onOpenChange={close}
        title="Loại tiềm năng"
        destructive
        submitText="Loại"
        fields={[
          {
            name: "reasonId",
            label: "Lý do",
            type: "select",
            required: true,
            options: reasons.map((r) => ({ label: r.label, value: r.value })),
          },
        ]}
        onSubmit={(v) =>
          actions.disqualify.mutate({ id: data.id, reasonId: v.reasonId })
        }
      />
      <PromptDialog
        open={dialog === "convert"}
        onOpenChange={close}
        title="Chuyển đổi tiềm năng"
        description="Tạo (hoặc gắn) khách hàng, người liên hệ và cơ hội trong một lần. Không thể hoàn tác."
        submitText="Chuyển đổi"
        fields={convertFields}
        onSubmit={async (v) => {
          const res = await actions.convert.mutate({
            id: data.id,
            existingCustomerId: v.existingCustomerId || undefined,
            opportunity: v.createOpportunity
              ? {
                  name: v.oppName,
                  salesStageId: v.salesStageId,
                  amount: v.amount,
                  expectedCloseDate:
                    v.expectedCloseDate ||
                    dayjs().add(30, "day").format("YYYY-MM-DD"),
                }
              : undefined,
          });
          const oppId = (res as any)?.data?.opportunityId;
          if (oppId)
            navigate(
              ROUTES.MAIN.SALES.children.OPPORTUNITY.children.DETAIL.path.replace(
                ":id",
                oppId,
              ),
            );
        }}
      />
    </>
  );
}
