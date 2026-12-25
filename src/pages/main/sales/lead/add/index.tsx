import { ROUTES } from "@/common/constants";
import { DuplicateAlert } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import type { LeadDto, SaveLeadDto } from "@/dto";
import { useLeadSourceOptions } from "@/hooks/catalog";
import { useCheckDuplicate } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { leadHooks } from "@/hooks/lead";
import { useRouter } from "@/routes/hooks";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { type Qualify, QualifyCard } from "../Qualify";

const R = ROUTES.MAIN.SALES.children.LEAD;
const KEYS = [
  "fullName",
  "companyName",
  "taxCode",
  "jobTitle",
  "phone",
  "email",
  "need",
  "expectedAmount",
  "leadSourceId",
  "ownerEmployeeId",
];

export function LeadForm({ initData }: { initData?: LeadDto }) {
  const router = useRouter();
  const isEdit = Boolean(initData?.id);
  const [watch, setWatch] = useState<Record<string, any>>({});
  const [qs] = useSearchParams();
  const [q, setQ] = useState<Qualify>({
    signals: initData?.signals,
    bant: initData?.bant,
    territoryId: initData?.territoryId,
    productId: initData?.productId,
  });
  const [touched, setTouched] = useState(false);
  const { data: sources } = useLeadSourceOptions();
  const { data: employees } = useEmployeeSelectBox();
  const { data: dup } = useCheckDuplicate(
    watch.phone,
    watch.email,
    watch.taxCode,
  );
  const duplicates = dup.filter(
    (d) => !(d.source === "lead" && d.id === initData?.id),
  );
  const { onCreate, isLoading: creating } = leadHooks.useCreate((res: any) =>
    res?.data?.id
      ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
      : router.back(),
  );
  const { onUpdate, isLoading: updating } = leadHooks.useUpdate(() =>
    router.back(),
  );

  const fields: FormField[] = [
    {
      name: "fullName",
      label: "Họ tên người liên hệ",
      type: "input",
      required: true,
      maxLength: 255,
    },
    { name: "companyName", label: "Công ty", type: "input", maxLength: 255 },
    { name: "jobTitle", label: "Chức danh", type: "input", maxLength: 255 },
    { name: "phone", label: "Điện thoại", type: "input", maxLength: 20 },
    { name: "email", label: "Email", type: "input", maxLength: 255 },
    { name: "taxCode", label: "Mã số thuế", type: "input", maxLength: 50 },
    ...(!isEdit
      ? [
          {
            name: "leadSourceId",
            label: "Nguồn",
            type: "select" as const,
            required: true,
            options: sources.map((s) => ({ id: s.value, name: s.label })),
          },
          {
            name: "ownerEmployeeId",
            label: "Giao cho",
            type: "select" as const,
            placeholder: "Mặc định: người tạo",
            options: (employees as any[]).map((e) => ({
              id: e.value,
              name: e.label,
            })),
          },
        ]
      : []),
    {
      name: "expectedAmount",
      label: "Giá trị dự kiến (₫)",
      type: "number",
      min: 0,
    },
    { name: "need", label: "Nhu cầu", type: "textarea", gridColumn: "span 3" },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-3">
        <DuplicateAlert items={duplicates} />
        <QualifyCard
          value={q}
          isEdit={isEdit}
          onChange={(v) => {
            setQ(v);
            setTouched(true);
          }}
        />
        <FormCustom
          title={isEdit ? `Sửa tiềm năng ${initData?.code}` : "Thêm tiềm năng"}
          fields={fields}
          initialValues={
            initData ??
            (qs.get("phone") ? { phone: qs.get("phone") } : undefined)
          }
          onChangeValue={(v) =>
            setWatch({ phone: v.phone, email: v.email, taxCode: v.taxCode })
          }
          loading={creating || updating}
          gridColumns={3}
          gap="20px"
          submitText="Lưu"
          cancelText="Hủy"
          onCancel={() => router.back()}
          onSubmit={(values) => {
            const payload: SaveLeadDto = {};
            for (const k of KEYS) {
              const v = values[k];
              if (v === "" || v === undefined || v === null) continue;
              (payload as any)[k] = k === "expectedAmount" ? Number(v) : v;
            }
            if (touched) Object.assign(payload, q);
            if (isEdit) onUpdate({ ...payload, id: initData!.id });
            else onCreate(payload);
          }}
        />
      </div>
    </BaseView>
  );
}

export default function AddLeadPage() {
  return <LeadForm />;
}
