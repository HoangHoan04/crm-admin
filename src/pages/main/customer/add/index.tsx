import { ROUTES } from "@/common/constants";
import { CHANNEL_ROLE, CUSTOMER_TYPE, toFormOptions } from "@/common/enums";
import { DuplicateAlert } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import type { CustomerDto, SaveCustomerDto } from "@/dto";
import {
  useCustomerGroupOptions,
  useLeadSourceOptions,
  useTerritoryOptions,
} from "@/hooks/catalog";
import { customerHooks, useCheckDuplicate } from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { useRouter } from "@/routes/hooks";
import { useState } from "react";

const R = ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER;
const opt = (list: { label: string; value: string }[]) =>
  list.map((o) => ({ id: o.value, name: o.label }));

const PAYLOAD_KEYS = [
  "code",
  "name",
  "customerType",
  "taxCode",
  "customerGroupId",
  "territoryId",
  "leadSourceId",
  "ownerEmployeeId",
  "parentCustomerId",
  "channelRole",
  "rank",
  "phone",
  "email",
  "industry",
  "address",
  "openFrom",
  "openTo",
];

export function CustomerForm({ initData }: { initData?: CustomerDto }) {
  const router = useRouter();
  const isEdit = Boolean(initData?.id);
  const [watch, setWatch] = useState<Record<string, any>>({});
  const { data: groups } = useCustomerGroupOptions();
  const { data: territories } = useTerritoryOptions();
  const { data: sources } = useLeadSourceOptions();
  const { data: employees } = useEmployeeSelectBox();
  const { data: duplicates } = useCheckDuplicate(
    watch.phone,
    watch.email,
    watch.taxCode,
  );
  const others = duplicates.filter(
    (d) => !(d.source === "customer" && d.id === initData?.id),
  );

  const { onCreate, isLoading: creating } = customerHooks.useCreate(
    (res: any) =>
      res?.data?.id
        ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
        : router.back(),
  );
  const { onUpdate, isLoading: updating } = customerHooks.useUpdate(() =>
    router.back(),
  );

  const fields: FormField[] = [
    ...(!isEdit
      ? [
          {
            name: "code",
            label: "Mã khách hàng",
            type: "input" as const,
            placeholder: "Bỏ trống để tự đánh số",
            maxLength: 50,
          },
        ]
      : []),
    {
      name: "name",
      label: "Tên khách hàng",
      type: "input",
      required: true,
      maxLength: 255,
    },
    {
      name: "customerType",
      label: "Loại hình",
      type: "select",
      required: true,
      options: toFormOptions(CUSTOMER_TYPE),
    },
    { name: "taxCode", label: "Mã số thuế", type: "input", maxLength: 50 },
    { name: "phone", label: "Điện thoại", type: "input", maxLength: 20 },
    { name: "email", label: "Email", type: "input", maxLength: 255 },
    {
      name: "customerGroupId",
      label: "Loại khách hàng",
      type: "select",
      options: opt(groups),
    },
    {
      name: "territoryId",
      label: "Khu vực",
      type: "select",
      options: opt(territories),
    },
    ...(!isEdit
      ? [
          {
            name: "leadSourceId",
            label: "Nguồn",
            type: "select" as const,
            options: opt(sources),
          },
        ]
      : []),
    ...(!isEdit
      ? [
          {
            name: "ownerEmployeeId",
            label: "Nhân viên phụ trách",
            type: "select" as const,
            placeholder: "Mặc định: người tạo",
            options: opt(employees as any),
          },
        ]
      : []),
    {
      name: "channelRole",
      label: "Vai trò kênh",
      type: "select",
      options: toFormOptions(CHANNEL_ROLE),
    },
    { name: "rank", label: "Hạng", type: "input", maxLength: 50 },
    { name: "industry", label: "Ngành nghề", type: "input", maxLength: 100 },
    {
      name: "openFrom",
      label: "Giờ mở cửa (để xếp tuyến ghé)",
      type: "input",
      placeholder: "07:30",
      maxLength: 5,
    },
    {
      name: "openTo",
      label: "Giờ đóng cửa",
      type: "input",
      placeholder: "17:30",
      maxLength: 5,
    },
    {
      name: "address",
      label: "Địa chỉ",
      type: "textarea",
      maxLength: 500,
      gridColumn: "span 3",
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-3">
        <DuplicateAlert items={others} />
        <FormCustom
          title={isEdit ? "Chỉnh sửa khách hàng" : "Thêm khách hàng"}
          fields={fields}
          initialValues={{
            customerType: "company",
            channelRole: "direct",
            ...initData,
          }}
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
            const payload: SaveCustomerDto = Object.fromEntries(
              Object.entries(values).filter(
                ([k, v]) =>
                  PAYLOAD_KEYS.includes(k) && v !== "" && v !== undefined,
              ),
            );
            if (isEdit) onUpdate({ ...payload, id: initData!.id });
            else onCreate(payload);
          }}
        />
      </div>
    </BaseView>
  );
}

export default function AddCustomerPage() {
  return <CustomerForm />;
}
