import { ROUTES } from "@/common/constants";
import {
  FORECAST_CATEGORY,
  OPPORTUNITY_TYPE,
  toFormOptions,
} from "@/common/enums";
import { ymd } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import type { OpportunityDto, SaveOpportunityDto } from "@/dto";
import { useLeadSourceOptions, useSalesStageOptions } from "@/hooks/catalog";
import { customerHooks, useCustomerOptions } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { opportunityHooks } from "@/hooks/opportunity";
import useQuery from "@/routes/hooks/use-query";
import { useRouter } from "@/routes/hooks";
import dayjs from "dayjs";
import { useState } from "react";

const R = ROUTES.MAIN.SALES.children.OPPORTUNITY;

export function OpportunityForm({ initData }: { initData?: OpportunityDto }) {
  const router = useRouter();
  const query = useQuery();
  const isEdit = Boolean(initData?.id);
  const [customerId, setCustomerId] = useState<string | undefined>(
    initData?.customerId ?? query.get("customerId") ?? undefined,
  );
  const { data: customers } = useCustomerOptions();
  const { data: customer } = customerHooks.useDetail(customerId);
  const { data: stages } = useSalesStageOptions();
  const { data: sources } = useLeadSourceOptions();
  const { data: employees } = useEmployeeSelectBox();
  const { onCreate, isLoading: creating } = opportunityHooks.useCreate(
    (res: any) =>
      res?.data?.id
        ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
        : router.back(),
  );
  const { onUpdate, isLoading: updating } = opportunityHooks.useUpdate(() =>
    router.back(),
  );

  const contactOptions = (customer?.contacts ?? []).map((c) => ({
    id: c.id,
    name: `${c.fullName}${c.jobTitle ? ` – ${c.jobTitle}` : ""}`,
  }));

  const fields: FormField[] = [
    {
      name: "name",
      label: "Tên cơ hội",
      type: "input",
      required: true,
      maxLength: 255,
      gridColumn: "span 2",
    },
    {
      name: "opportunityType",
      label: "Loại",
      type: "select",
      options: toFormOptions(OPPORTUNITY_TYPE),
    },
    ...(!isEdit
      ? [
          {
            name: "customerId",
            label: "Khách hàng",
            type: "select" as const,
            required: true,
            options: customers.map((c) => ({ id: c.value, name: c.label })),
            onChange: (v: string) => setCustomerId(v),
          },
          {
            name: "salesStageId",
            label: "Giai đoạn",
            type: "select" as const,
            placeholder: "Giai đoạn mở đầu tiên",
            options: stages
              .filter((s) => s.stageType === "open")
              .map((s) => ({ id: s.value, name: s.label })),
          },
        ]
      : []),
    {
      name: "contactId",
      label: "Người liên hệ",
      type: "select",
      options: contactOptions,
    },
    {
      name: "amount",
      label: "Giá trị (₫)",
      type: "number",
      required: true,
      min: 0,
    },
    ...(!isEdit
      ? [
          {
            name: "expectedCloseDate",
            label: "Ngày dự kiến chốt",
            type: "datepicker" as const,
            required: true,
          },
          {
            name: "ownerEmployeeId",
            label: "Phụ trách",
            type: "select" as const,
            placeholder: "Mặc định: người phụ trách khách",
            options: (employees as any[]).map((e) => ({
              id: e.value,
              name: e.label,
            })),
          },
          {
            name: "leadSourceId",
            label: "Nguồn",
            type: "select" as const,
            options: sources.map((s) => ({ id: s.value, name: s.label })),
          },
        ]
      : [
          {
            name: "forecastCategory",
            label: "Nhóm dự báo",
            type: "select" as const,
            options: toFormOptions(FORECAST_CATEGORY),
          },
          {
            name: "competitor",
            label: "Đối thủ",
            type: "input" as const,
            maxLength: 255,
          },
        ]),
    {
      name: "nextStep",
      label: "Bước tiếp theo",
      type: "input",
      maxLength: 500,
      gridColumn: "span 2",
    },
    { name: "nextStepDate", label: "Ngày thực hiện", type: "datepicker" },
  ];

  return (
    <BaseView>
      <FormCustom
        title={isEdit ? `Sửa cơ hội ${initData?.code}` : "Thêm cơ hội"}
        fields={fields}
        initialValues={{
          opportunityType: "new",
          customerId,
          expectedCloseDate: dayjs().add(30, "day").toDate(),
          ...initData,
          amount: initData ? Number(initData.amount) : undefined,
        }}
        loading={creating || updating}
        gridColumns={3}
        gap="20px"
        submitText="Lưu"
        cancelText="Hủy"
        onCancel={() => router.back()}
        onSubmit={(v) => {
          const allowed = new Set(fields.map((f) => f.name));
          const payload: SaveOpportunityDto = {};
          for (const [k, val] of Object.entries(v)) {
            if (
              !allowed.has(k) ||
              val === "" ||
              val === undefined ||
              val === null
            )
              continue;
            (payload as any)[k] =
              k === "amount"
                ? Number(val)
                : ["expectedCloseDate", "nextStepDate"].includes(k)
                  ? ymd(val)
                  : val;
          }
          if (isEdit) onUpdate({ ...payload, id: initData!.id });
          else onCreate(payload);
        }}
      />
    </BaseView>
  );
}

export default function AddOpportunityPage() {
  return <OpportunityForm />;
}
