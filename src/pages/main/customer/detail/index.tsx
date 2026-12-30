import { ROUTES } from "@/common/constants";
import {
  BUYING_ROLE,
  CHANNEL_ROLE,
  CUSTOMER_TYPE,
  enumLabel,
  OPPORTUNITY_STATUS,
  crmOptions,
} from "@/common/enums";
import {
  ActiveTag,
  CrmTag,
  dmy,
  dmyhm,
  CustomerBriefCard,
  CustomFieldsCard,
  InfoItem,
  money,
  PromptDialog,
  type PromptField,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import type { RowAction, TableColumn } from "@/components/layout/TableCustom";
import TableCustom from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContactDto, OpportunityDto } from "@/dto";
import {
  customerHooks,
  useChangeOwner,
  useRemoveContact,
  useSaveContact,
} from "@/hooks/customer";
import { useEmployeeSelectBox } from "@/hooks/employee";
import { opportunityHooks } from "@/hooks/opportunity";
import { CustomerCreditTab } from "./CreditTab";
import { CustomerTicketsTab } from "./TicketsTab";
import { CustomerPrivacyTab } from "./PrivacyTab";
import CustomerReceivableTab from "./ReceivableTab";
import { PortalAccounts } from "@/pages/main/channel/distributor/PortalAccounts";
import { MergeRequestDialog } from "../merge";
import { CustomerTierCard } from "@/pages/main/engagement/membership";
import { ActivityDialog, ActivityList } from "@/pages/main/engagement/activity";
import {
  ArrowLeft,
  Ban,
  CheckCircle,
  Edit,
  History,
  Info,
  Plus,
  Star,
  Target,
  Trash2,
  UserCog,
  Users,
  Wallet,
  Headset,
  GitMerge,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const R = ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER;
const OPP = ROUTES.MAIN.SALES.children.OPPORTUNITY;

const contactFields = (c?: ContactDto): PromptField[] => [
  {
    name: "fullName",
    label: "Họ tên",
    type: "text",
    required: true,
    defaultValue: c?.fullName,
  },
  {
    name: "jobTitle",
    label: "Chức danh",
    type: "text",
    defaultValue: c?.jobTitle,
  },
  {
    name: "buyingRole",
    label: "Vai trò mua hàng",
    type: "select",
    options: crmOptions.buyingRole,
    defaultValue: c?.buyingRole,
  },
  { name: "phone", label: "Điện thoại", type: "text", defaultValue: c?.phone },
  { name: "email", label: "Email", type: "text", defaultValue: c?.email },
  {
    name: "isPrimary",
    label: "Liên hệ chính",
    type: "checkbox",
    defaultValue: c?.isPrimary ?? false,
  },
];

export default function DetailCustomerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = customerHooks.useDetail(id);
  const { onSetActive } = customerHooks.useSetActive();
  const { onRemove } = customerHooks.useRemove(() => navigate(R.path));
  const changeOwner = useChangeOwner();
  const saveContact = useSaveContact();
  const removeContact = useRemoveContact();
  const { data: employees } = useEmployeeSelectBox();
  const opps = opportunityHooks.usePagination(
    id ? { skip: 0, take: 100, where: { customerId: id } } : undefined,
  );
  const [dialog, setDialog] = useState<null | "owner" | "contact">(null);
  const [merging, setMerging] = useState(false);
  const [newAct, setNewAct] = useState(false);
  const [editingContact, setEditingContact] = useState<
    ContactDto | undefined
  >();

  if (isLoading) return <BaseView isLoading />;
  if (!data)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy khách hàng
        </div>
      </BaseView>
    );

  const contactColumns: TableColumn<ContactDto>[] = [
    {
      field: "fullName",
      header: "Họ tên",
      width: 200,
      body: (r) => (
        <span className="flex items-center gap-1">
          {r.isPrimary && (
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
          )}
          {r.fullName}
        </span>
      ),
    },
    { field: "jobTitle", header: "Chức danh", width: 160 },
    {
      field: "buyingRole",
      header: "Vai trò",
      width: 160,
      body: (r) => enumLabel(BUYING_ROLE, r.buyingRole),
    },
    { field: "phone", header: "Điện thoại", width: 140 },
    { field: "email", header: "Email", width: 200 },
  ];
  const contactActions: RowAction<ContactDto>[] = [
    {
      key: "edit",
      icon: <Edit className="size-3.5" />,
      tooltip: "Sửa",
      severity: "warning",
      onClick: (r) => {
        setEditingContact(r);
        setDialog("contact");
      },
    },
    {
      key: "delete",
      icon: <Trash2 className="size-3.5" />,
      tooltip: "Xóa",
      severity: "danger",
      onClick: (r) => removeContact.mutate(r.id),
    },
  ];
  const oppColumns: TableColumn<OpportunityDto>[] = [
    { field: "code", header: "Mã", width: 140 },
    { field: "name", header: "Tên cơ hội", width: 240 },
    {
      field: "salesStage",
      header: "Giai đoạn",
      width: 150,
      body: (r) => r.salesStage?.name ?? "—",
    },
    {
      field: "amount",
      header: "Giá trị",
      width: 150,
      align: "right",
      body: (r) => money(r.amount),
    },
    {
      field: "expectedCloseDate",
      header: "Dự kiến chốt",
      width: 130,
      body: (r) => dmy(r.expectedCloseDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={OPPORTUNITY_STATUS} code={r.status} />,
    },
  ];

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">{data.name}</h2>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                    {data.code}
                  </span>
                  <CrmTag items={CUSTOMER_TYPE} code={data.customerType} />
                  <ActiveTag isActive={data.isActive} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  Phụ trách: {data.ownerEmployee?.fullName ?? "—"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(R.children.EDIT.path.replace(":id", data.id))
                  }
                >
                  <Edit className="size-3.5" /> Sửa
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDialog("owner")}
                >
                  <UserCog className="size-3.5" /> Bàn giao
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(`${OPP.children.ADD.path}?customerId=${data.id}`)
                  }
                >
                  <Target className="size-3.5" /> Tạo cơ hội
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMerging(true)}
                >
                  <GitMerge className="size-3.5" /> Gộp hồ sơ trùng
                </Button>
                <MergeRequestDialog
                  open={merging}
                  onClose={() => setMerging(false)}
                  target={{ id: data.id, name: `${data.code} - ${data.name}` }}
                />
                {data.isActive ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      onSetActive({ id: data.id, isActive: false })
                    }
                  >
                    <Ban className="size-3.5" /> Ngừng theo dõi
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSetActive({ id: data.id, isActive: true })}
                  >
                    <CheckCircle className="size-3.5" /> Theo dõi lại
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(data.id)}
                >
                  <Trash2 className="size-3.5" /> Xóa
                </Button>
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
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Thông tin chung</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <InfoItem label="Mã số thuế" value={data.taxCode || "—"} />
              <InfoItem label="Điện thoại" value={data.phone || "—"} />
              <InfoItem label="Email" value={data.email || "—"} />
              <InfoItem
                label="Loại khách hàng"
                value={data.customerGroup?.name ?? "—"}
              />
              <InfoItem label="Khu vực" value={data.territory?.name ?? "—"} />
              <InfoItem label="Nguồn" value={data.leadSource?.name ?? "—"} />
              <InfoItem
                label="Vai trò kênh"
                value={enumLabel(CHANNEL_ROLE, data.channelRole)}
              />
              <InfoItem label="Hạng" value={data.rank || "—"} />
              <InfoItem label="Ngành nghề" value={data.industry || "—"} />
              <InfoItem label="Ngày tạo" value={dmyhm(data.createdDate)} />
              <InfoItem
                label="Địa chỉ"
                value={data.address || "—"}
                className="md:col-span-2"
              />
            </CardContent>
          </Card>
          <CustomerBriefCard customerId={data.id} />
          <CustomerTierCard customerId={data.id} />
          <PortalAccounts
            customerId={data.id}
            path="customer-accounts"
            emptyText="Chưa cấp. Khách có tài khoản sẽ tự xem đơn, công nợ, bảo hành, đặt lại hàng và gửi yêu cầu hỗ trợ."
          />
          <CustomFieldsCard path="customers" id={id!} />
        </div>
      ),
    },
    {
      key: "contacts",
      title: `Liên hệ (${data.contacts?.length ?? 0})`,
      icon: <Users className="size-3.5" />,
      content: (
        <div className="p-4">
          <TableCustom<ContactDto>
            data={data.contacts ?? []}
            columns={contactColumns}
            rowActions={contactActions}
            showGridlines
            emptyText="Chưa có người liên hệ"
            toolbar={{
              show: true,
              align: "between",
              leftContent: (
                <Button
                  size="sm"
                  onClick={() => {
                    setEditingContact(undefined);
                    setDialog("contact");
                  }}
                >
                  <Plus className="size-3.5" /> Thêm liên hệ
                </Button>
              ),
            }}
          />
        </div>
      ),
    },
    {
      key: "opportunities",
      title: `Cơ hội (${opps.total})`,
      icon: <Target className="size-3.5" />,
      content: (
        <div className="p-4">
          <TableCustom<OpportunityDto>
            data={opps.data}
            columns={oppColumns}
            loading={opps.isLoading}
            showGridlines
            emptyText="Chưa có cơ hội"
            rowActions={[
              {
                key: "view",
                icon: <Info className="size-3.5" />,
                tooltip: "Xem",
                severity: "info",
                onClick: (r) =>
                  navigate(OPP.children.DETAIL.path.replace(":id", r.id)),
              },
            ]}
          />
        </div>
      ),
    },
    {
      key: "credit",
      title: "Công nợ & đơn hàng",
      icon: <Wallet className="size-3.5" />,
      content: <CustomerCreditTab customerId={data.id} />,
    },
    {
      key: "receivable",
      title: "Thu tiền & điểm",
      icon: <Wallet className="size-3.5" />,
      content: (
        <CustomerReceivableTab customer={{ id: data.id, name: data.name }} />
      ),
    },
    {
      key: "activities",
      title: "Hoạt động",
      icon: <History className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-2">
          <div>
            <Button size="sm" onClick={() => setNewAct(true)}>
              Thêm hoạt động
            </Button>
          </div>
          <ActivityList where={{ customerId: data.id }} />
          {newAct && (
            <ActivityDialog
              customer={{ id: data.id, name: data.name }}
              onClose={() => setNewAct(false)}
            />
          )}
        </div>
      ),
    },
    {
      key: "tickets",
      title: "Chăm sóc",
      icon: <Headset className="size-3.5" />,
      content: <CustomerTicketsTab customerId={data.id} />,
    },
    {
      key: "privacy",
      title: "Dữ liệu cá nhân",
      icon: <ShieldCheck className="size-3.5" />,
      content: (
        <CustomerPrivacyTab customer={{ id: data.id, name: data.name }} />
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="CustomerEntity"
          entityId={data.id}
          title={`Lịch sử: ${data.name}`}
        />
      ),
    },
  ];

  return (
    <>
      <BaseView tabs={tabs} />
      <PromptDialog
        open={dialog === "owner"}
        onOpenChange={(o) => !o && setDialog(null)}
        title="Bàn giao khách hàng"
        description="Các cơ hội đang mở của khách sẽ chuyển theo người phụ trách mới."
        fields={[
          {
            name: "ownerEmployeeId",
            label: "Nhân viên nhận",
            type: "select",
            required: true,
            options: (employees as any[]).map((e) => ({
              label: e.label,
              value: e.value,
            })),
          },
          {
            name: "includeOpenOpportunities",
            label: "Chuyển luôn các cơ hội đang mở",
            type: "checkbox",
            defaultValue: true,
          },
        ]}
        onSubmit={(v) =>
          changeOwner.mutate({
            id: data.id,
            ownerEmployeeId: v.ownerEmployeeId,
            includeOpenOpportunities: Boolean(v.includeOpenOpportunities),
          })
        }
      />
      <PromptDialog
        open={dialog === "contact"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={editingContact ? "Sửa người liên hệ" : "Thêm người liên hệ"}
        fields={contactFields(editingContact)}
        onSubmit={(v) =>
          saveContact.mutate({
            ...v,
            isPrimary: Boolean(v.isPrimary),
            customerId: data.id,
            id: editingContact?.id,
          })
        }
      />
    </>
  );
}
