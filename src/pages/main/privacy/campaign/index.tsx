import { ROUTES } from "@/common/constants";
import { CAMPAIGN_STATUS, MSG_CHANNEL, opts } from "@/common/enums";
import {
  CrmTag,
  dmy,
  Field,
  FormDialog,
  money,
  NativeSelect,
  PagedTable,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, usePaged } from "@/hooks/_api";
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye, Plus } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.CAMPAIGN;
const R = ROUTES.MAIN.PRIVACY.children.CAMPAIGN;

export default function CampaignListPage() {
  const router = useRouter();
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [status, setStatus] = useState("");
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where: { status: status || undefined },
  });
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    name: "",
    channel: "sms",
    messageBody: "",
    endDate: "",
    budget: "",
    objective: "",
  });
  const act = useAct(
    [[EP.PAGINATION]],
    (r) =>
      r?.data?.id &&
      router.push(R.children.DETAIL.path.replace(":id", r.data.id)),
  );
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 120 },
    { field: "name", header: "Tên", width: 240 },
    {
      field: "channel",
      header: "Kênh",
      width: 120,
      body: (r) => <CrmTag items={MSG_CHANNEL} code={r.channel} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={CAMPAIGN_STATUS} code={r.status} />,
    },
    {
      field: "stats",
      header: "Đã gửi / chờ / chặn",
      width: 170,
      body: (r) =>
        `${r.stats.sent} / ${r.stats.pending} / ${r.stats.blocked + r.stats.optedOut}`,
    },
    {
      field: "endDate",
      header: "Kết thúc",
      width: 110,
      body: (r) => dmy(r.endDate),
    },
    {
      field: "budget",
      header: "Ngân sách",
      width: 140,
      body: (r) => money(r.budget),
    },
    {
      field: "owner",
      header: "Phụ trách",
      width: 160,
      body: (r) => r.ownerEmployee?.fullName,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem",
            severity: "info",
            onClick: (r) =>
              router.push(R.children.DETAIL.path.replace(":id", r.id)),
          },
        ]}
        toolbar={
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <Plus className="size-3.5" /> Tạo chiến dịch
            </Button>
            <NativeSelect
              value={status}
              onChange={setStatus}
              options={opts(CAMPAIGN_STATUS)}
              placeholder="Mọi trạng thái"
            />
          </div>
        }
      />
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Tạo chiến dịch gửi tin"
        disabled={!f.name.trim() || !f.messageBody.trim()}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              name: f.name,
              channel: f.channel,
              messageBody: f.messageBody,
              endDate: f.endDate || undefined,
              budget: f.budget ? Number(f.budget) : undefined,
              objective: f.objective || undefined,
            },
          })
        }
      >
        <Field label="Tên" required>
          <Input
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Kênh">
            <NativeSelect
              value={f.channel}
              onChange={(v) => setF({ ...f, channel: v || "sms" })}
              options={opts(MSG_CHANNEL)}
              placeholder="SMS"
            />
          </Field>
          <Field label="Ngày kết thúc">
            <Input
              type="date"
              value={f.endDate}
              onChange={(e) => setF({ ...f, endDate: e.target.value })}
            />
          </Field>
          <Field
            label="Ngân sách"
            hint="Có ngân sách thì giám đốc phải duyệt trước khi gửi"
          >
            <Input
              type="number"
              value={f.budget}
              onChange={(e) => setF({ ...f, budget: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Mục tiêu đo lường" hint="Ví dụ: 50 tiềm năng mới, 10 đơn">
          <Input
            value={f.objective}
            onChange={(e) => setF({ ...f, objective: e.target.value })}
          />
        </Field>
        <Field
          label="Nội dung tin"
          required
          hint={`${f.messageBody.length} ký tự. Tin quảng cáo nên có cách từ chối nhận tin.`}
        >
          <Textarea
            rows={4}
            value={f.messageBody}
            onChange={(e) => setF({ ...f, messageBody: e.target.value })}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
