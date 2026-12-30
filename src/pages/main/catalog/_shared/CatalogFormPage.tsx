import LoadingScreen from "@/components/common/LoadingScreen";
import BaseView from "@/components/layout/BaseView";
import { FormCustom, type FormField } from "@/components/layout/FormCustom";
import type { CatalogDto } from "@/dto";
import { useRouter } from "@/routes/hooks";
import { useParams } from "react-router-dom";
import type { CatalogConfig } from "./types";

function CatalogForm({
  config,
  initData,
}: {
  config: CatalogConfig;
  initData?: CatalogDto;
}) {
  const router = useRouter();
  const isEdit = Boolean(initData?.id);
  const { onCreate, isLoading: creating } = config.hooks.useCreate(() =>
    router.back(),
  );
  const { onUpdate, isLoading: updating } = config.hooks.useUpdate(() =>
    router.back(),
  );
  const extra = config.useExtraFields?.(isEdit, initData) ?? [];

  const fields: FormField[] = [
    {
      name: "code",
      label: "Mã",
      type: "input",
      required: true,
      maxLength: 50,
      placeholder: "VD: WEB",
      disabled: initData?.managedByWms,
    },
    {
      name: "name",
      label: "Tên",
      type: "input",
      required: true,
      maxLength: 255,
      disabled: initData?.managedByWms,
    },
    ...extra,
    {
      name: "description",
      label: "Mô tả",
      type: "textarea",
      maxLength: 500,
      gridColumn: "span 3",
    },
  ];

  const pick = (v: Record<string, any>) => {
    const allowed = new Set(fields.map((f) => f.name));
    const out = Object.fromEntries(
      Object.entries(v).filter(([k]) => allowed.has(k)),
    );
    return config.toPayload ? config.toPayload(out) : out;
  };

  return (
    <BaseView>
      <FormCustom
        title={`${isEdit ? "Chỉnh sửa" : "Thêm"} ${config.noun}`}
        fields={fields}
        initialValues={{ ...config.defaultValues, ...initData }}
        loading={creating || updating}
        gridColumns={3}
        gap="20px"
        submitText="Lưu"
        cancelText="Hủy"
        onCancel={() => router.back()}
        onSubmit={(values) => {
          const payload = pick(values);
          if (isEdit) onUpdate({ ...payload, id: initData!.id });
          else onCreate(payload);
        }}
      />
    </BaseView>
  );
}

export function CatalogAddPage({ config }: { config: CatalogConfig }) {
  return <CatalogForm config={config} />;
}

export function CatalogEditPage({ config }: { config: CatalogConfig }) {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = config.hooks.useDetail(id);
  if (isLoading || !data) return <LoadingScreen />;
  return <CatalogForm config={config} initData={data} />;
}
