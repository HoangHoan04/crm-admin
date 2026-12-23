import { ROUTES } from "@/common/constants";
import { enumData } from "@/common/enums";
import { formatDateTime, getEnumName } from "@/common/helpers";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { StatusTag } from "@/components/ui/status-tag";
import { useChangePasswordEmployee, useEmployeeDetail } from "@/hooks/employee";
import { ArrowLeft, Edit, History, Info, KeyRound, User } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import ChangePasswordForm from "../../_shared/ChangePasswordForm";

export default function DetailEmployeePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useEmployeeDetail(id);
  const { onChangePassword, isLoading: isChanging } =
    useChangePasswordEmployee();

  if (isLoading) {
    return (
      <BaseView>
        <div className="flex h-full items-center justify-center p-12">
          <Spinner className="size-10 text-primary" />
        </div>
      </BaseView>
    );
  }

  if (!data) {
    return (
      <BaseView>
        <div className="flex h-full flex-col items-center justify-center gap-4 p-12">
          <p className="font-medium text-muted-foreground">
            Không tìm thấy nhân viên
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="size-3.5" />
            Quay lại
          </Button>
        </div>
      </BaseView>
    );
  }

  const tabs = [
    {
      key: "info",
      title: "Thông tin chi tiết",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                {data.avatarUrl ? (
                  <img
                    src={data.avatarUrl}
                    alt={data.fullName}
                    className="size-14 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <User className="size-7" />
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold">{data.fullName}</h2>
                    <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                      {data.code}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2">
                    <StatusTag
                      severity={data.isDeleted ? "danger" : "success"}
                      value={
                        data.isDeleted ? "Ngưng hoạt động" : "Đang hoạt động"
                      }
                    />
                    {data.user?.isAdmin && (
                      <StatusTag severity="info" value="Admin" />
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(
                      ROUTES.MAIN.USER_MANAGER.children.EMPLOYEE_MANAGER.children.EDIT_EMPLOYEE.path.replace(
                        ":id",
                        data.id,
                      ),
                    )
                  }
                >
                  <Edit className="size-3.5" />
                  Chỉnh sửa
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft className="size-3.5" />
                  Quay lại
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin chung</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <InfoItem label="Mã nhân viên" value={data.code} />
              <InfoItem label="Họ tên" value={data.fullName} />
              <InfoItem
                label="Giới tính"
                value={getEnumName(enumData.GENDER, data.gender) || data.gender}
              />
              <InfoItem label="Số điện thoại" value={data.phone || "—"} />
              <InfoItem label="Email" value={data.email || "—"} />
              <InfoItem
                label="Tài khoản"
                value={data.user?.username || data.code}
              />
              <InfoItem
                label="Vai trò"
                value={data.roles?.map((role) => role.name).join(", ") || "—"}
                className="md:col-span-3"
              />
              <InfoItem
                label="Mô tả"
                value={data.description || "Chưa có mô tả"}
                className="md:col-span-3"
              />
              <InfoItem
                label="Ngày tạo"
                value={
                  data.createdDate ? formatDateTime(data.createdDate) : "—"
                }
              />
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      key: "password",
      title: "Đổi mật khẩu",
      icon: <KeyRound className="size-3.5" />,
      content: (
        <ChangePasswordForm
          loading={isChanging}
          onSubmit={(payload) => onChangePassword({ ...payload, id: data.id })}
        />
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="Employee"
          entityId={data.id}
          title={`Lịch sử thao tác: ${data.fullName}`}
        />
      ),
    },
  ];

  return <BaseView tabs={tabs} />;
}

function InfoItem({
  label,
  value,
  className = "",
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
