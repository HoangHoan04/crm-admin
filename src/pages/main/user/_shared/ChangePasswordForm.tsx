import { type FormField, FormCustom } from "@/components/layout/FormCustom";
import type { ChangePasswordDto } from "@/dto";
import { useToast } from "@/store/toastStore";
import { useMemo } from "react";

export default function ChangePasswordForm({
  loading,
  onSubmit,
}: {
  loading?: boolean;
  onSubmit: (data: ChangePasswordDto) => void;
}) {
  const { showToast } = useToast();
  const fields = useMemo(
    (): FormField[] => [
      {
        name: "newPassword",
        label: "Mật khẩu mới",
        type: "input",
        required: true,
        placeholder: "Tối thiểu 6 ký tự",
        maxLength: 50,
      },
      {
        name: "confirmPassword",
        label: "Xác nhận mật khẩu",
        type: "input",
        required: true,
        placeholder: "Nhập lại mật khẩu mới",
        maxLength: 50,
      },
    ],
    [],
  );

  return (
    <div className="p-6">
      <FormCustom
        title="Đổi mật khẩu"
        showDivider={true}
        fields={fields}
        loading={loading}
        onSubmit={(values) => {
          if (values.newPassword !== values.confirmPassword) {
            showToast({
              type: "error",
              title: "Lỗi",
              message: "Mật khẩu xác nhận không khớp",
              timeout: 3000,
            });
            return;
          }
          onSubmit({
            newPassword: values.newPassword,
            confirmPassword: values.confirmPassword,
          });
        }}
        submitText="Cập nhật mật khẩu"
        cancelText="Làm mới"
        onCancel={() => undefined}
        gap="20px"
        gridColumns={2}
      />
    </div>
  );
}
