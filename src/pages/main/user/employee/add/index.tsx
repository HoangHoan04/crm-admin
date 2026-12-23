import { enumData } from "@/common/enums";
import { getEnumOptions } from "@/common/helpers";
import BaseView from "@/components/layout/BaseView";
import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import type { EmployeeDto } from "@/dto";
import { useCreateEmployee } from "@/hooks/employee";
import { useRoleSelectBox } from "@/hooks/role";
import { useRouter } from "@/routes/hooks";
import { useMemo } from "react";

function AddEmployeePage({
  initData,
  isEdit = false,
  handleUpdate,
  title = "Tạo mới nhân viên",
  isLoadingUpdate = false,
  onCancel,
}: {
  initData?: EmployeeDto;
  isEdit?: boolean;
  handleUpdate?: (data: EmployeeDto) => void;
  title?: string;
  isLoadingUpdate?: boolean;
  onCancel?: () => void;
}) {
  const { isLoading, onCreate } = useCreateEmployee();
  const { data: roles } = useRoleSelectBox();
  const router = useRouter();

  const roleOptions = useMemo(
    () =>
      roles.map((item) => ({
        id: item.id || item.value,
        name: item.label || item.name,
        value: item.id || item.value,
      })),
    [roles],
  );

  const formFields = useMemo(
    (): FormField[] => [
      {
        name: "code",
        label: "Mã nhân viên",
        type: "input",
        required: true,
        placeholder: "VD: NV001 (dùng làm username, tối thiểu 3 ký tự)",
        maxLength: 50,
      },
      {
        name: "fullName",
        label: "Họ và tên",
        type: "input",
        required: true,
        placeholder: "Nhập họ tên",
        maxLength: 255,
      },
      {
        name: "gender",
        label: "Giới tính",
        type: "select",
        required: true,
        options: getEnumOptions(enumData.GENDER),
        placeholder: "Chọn giới tính",
      },
      {
        name: "phone",
        label: "Số điện thoại",
        type: "phoneNumber",
        required: true,
        placeholder: "Nhập số điện thoại",
        maxLength: 10,
      },
      {
        name: "email",
        label: "Email",
        type: "email",
        placeholder: "email@example.com",
        maxLength: 255,
      },
      {
        name: "birthday",
        label: "Ngày sinh",
        type: "datepicker",
      },
      {
        name: "roleIds",
        label: "Vai trò",
        type: "multiselect",
        options: roleOptions,
        placeholder: "Chọn vai trò",
        gridColumn: "span 2",
      },
      {
        name: "description",
        label: "Mô tả",
        type: "textarea",
        placeholder: "Nhập mô tả",
        gridColumn: "span 3",
      },
      {
        name: "avatar",
        label: "Ảnh đại diện",
        type: "image",
        isSingle: true,
        gridColumn: "span 3",
      },
    ],
    [roleOptions],
  );

  const handleSubmit = (payload: any) => {
    if (isEdit && handleUpdate) handleUpdate(payload);
    else onCreate(payload);
  };

  return (
    <BaseView>
      <FormCustom
        title={title}
        showDivider
        fields={formFields}
        initialValues={{
          ...initData,
          roleIds: initData?.roles?.map((role) => role.id) || initData?.roleIds,
          avatar: initData?.avatarUrl,
        }}
        loading={isLoading || isLoadingUpdate}
        onSubmit={handleSubmit}
        onCancel={onCancel || (() => router.back())}
        submitText="Lưu thông tin"
        cancelText="Hủy bỏ"
        gap="20px"
        gridColumns={3}
      />
    </BaseView>
  );
}

export default AddEmployeePage;
