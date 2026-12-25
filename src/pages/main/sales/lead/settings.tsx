import { ASSIGN_METHOD, LEAD_SIGNAL, SEND_CHANNEL, opts } from "@/common/enums";
import {
  ActiveTag,
  API,
  CrmTag,
  EmployeeSelect,
  Field,
  FormDialog,
  NativeSelect,
  RemoteSelect,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS, API_ROUTES } from "@/services/endpoint";
import { Edit, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

const RULES = `${API}/lead-rules`;
const FORMS = `${API}/web-forms`;

function ScoringTab() {
  const { data } = useGet<any>(`${RULES}/scoring`);
  const act = useAct([[`${RULES}/scoring`]]);
  const [edit, setEdit] = useState<Record<string, string>>({});
  const rows: any[] = data?.data ?? [];
  return (
    <div className="max-w-2xl p-3">
      <p className="mb-3 text-sm text-muted-foreground">
        Điểm tiềm năng là tổng các dấu hiệu nhân viên đánh dấu, giữ trong khoảng
        0 đến 100. Từ 60 là nóng, từ 30 là ấm, dưới 30 là lạnh. Sửa điểm ở đây
        áp dụng cho lần lưu tiềm năng sau.
      </p>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted-foreground">
          <tr>
            <th className="py-1">Dấu hiệu</th>
            <th className="w-32">Điểm</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.signal} className="border-t">
              <td className="py-1.5">
                {LEAD_SIGNAL[r.signal]?.name ?? r.name}
              </td>
              <td>
                <Input
                  type="number"
                  aria-label={LEAD_SIGNAL[r.signal]?.name ?? r.name}
                  className="h-8"
                  value={edit[r.signal] ?? String(r.points)}
                  onChange={(e) =>
                    setEdit({ ...edit, [r.signal]: e.target.value })
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button
        className="mt-3"
        size="sm"
        disabled={!Object.keys(edit).length}
        onClick={() =>
          act.mutate(
            {
              method: "put",
              url: `${RULES}/scoring`,
              body: {
                rules: rows.map((r) => ({
                  signal: r.signal,
                  points: Number(edit[r.signal] ?? r.points),
                  isActive: r.isActive,
                })),
              },
            },
            { onSuccess: () => setEdit({}) },
          )
        }
      >
        Lưu điểm
      </Button>
    </div>
  );
}

const RULE0 = {
  id: "",
  name: "",
  priority: "10",
  leadSourceId: "",
  territoryId: "",
  productId: "",
  method: "round_robin",
  employeeIds: [] as string[],
  isActive: true,
};

function AssignmentTab() {
  const { data, isLoading } = useGet<any>(`${RULES}/assignment`);
  const { data: emps } = useGet<any[]>(API_ENDPOINTS.EMPLOYEE.SELECT_BOX);
  const { data: sources } = useGet<any[]>(API_ENDPOINTS.LEAD_SOURCE.SELECT_BOX);
  const act = useAct([[`${RULES}/assignment`]]);
  const [f, setF] = useState<typeof RULE0 | null>(null);
  const name = (id: string) => emps?.find((e) => e.value === id)?.label ?? "…";
  const columns: TableColumn<any>[] = [
    { field: "priority", header: "Thứ tự", width: 80 },
    { field: "name", header: "Quy tắc", width: 200 },
    {
      field: "cond",
      header: "Áp dụng cho",
      width: 220,
      body: (r) =>
        [
          r.leadSourceId &&
            (sources?.find((s) => s.value === r.leadSourceId)?.label ??
              "Một nguồn"),
          r.territoryId && "Theo khu vực",
          r.productId && "Theo hàng hóa",
        ]
          .filter(Boolean)
          .join(", ") || "Mọi tiềm năng",
    },
    {
      field: "method",
      header: "Cách chia",
      width: 150,
      body: (r) => <CrmTag items={ASSIGN_METHOD} code={r.method} />,
    },
    {
      field: "employeeIds",
      header: "Người nhận",
      width: 280,
      body: (r) => r.employeeIds.map(name).join(", "),
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 130,
      body: (r) => <ActiveTag isActive={r.isActive} />,
    },
  ];
  return (
    <div className="p-3">
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có quy tắc: tiềm năng mới thuộc về người nhập"
        rowActions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Sửa",
            severity: "warning",
            onClick: (r) =>
              setF({
                ...RULE0,
                ...Object.fromEntries(
                  Object.keys(RULE0).map((k) => [k, r[k] ?? ""]),
                ),
                priority: String(r.priority),
              } as typeof RULE0),
          },
          {
            key: "d",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa",
            severity: "danger",
            onClick: (r) =>
              act.mutate({
                method: "delete",
                url: `${RULES}/assignment/${r.id}`,
              }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm" onClick={() => setF(RULE0)}>
                <Plus className="size-3.5" /> Thêm quy tắc
              </Button>
              <span className="text-xs text-muted-foreground">
                Xét từ thứ tự nhỏ đến lớn, dùng quy tắc khớp đầu tiên. Quá hạn
                liên hệ thì hệ thống thu lại và chia cho người khác.
              </span>
            </div>
          ),
        }}
      />
      {f && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setF(null)}
          title={f.id ? "Sửa quy tắc" : "Thêm quy tắc"}
          disabled={!f.name.trim() || !f.employeeIds.length}
          onSubmit={() =>
            act.mutate({
              method: f.id ? "patch" : "post",
              url: `${RULES}/assignment${f.id ? `/${f.id}` : ""}`,
              body: {
                name: f.name,
                priority: Number(f.priority || 0),
                leadSourceId: f.leadSourceId || undefined,
                territoryId: f.territoryId || undefined,
                productId: f.productId || undefined,
                method: f.method,
                employeeIds: f.employeeIds,
                isActive: f.isActive,
              },
            })
          }
        >
          <Field label="Tên quy tắc" required>
            <Input
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Thứ tự">
              <Input
                type="number"
                value={f.priority}
                onChange={(e) => setF({ ...f, priority: e.target.value })}
              />
            </Field>
            <Field label="Cách chia">
              <NativeSelect
                value={f.method}
                onChange={(v) => v && setF({ ...f, method: v })}
                options={opts(ASSIGN_METHOD)}
              />
            </Field>
            <Field label="Nguồn">
              <RemoteSelect
                url={API_ENDPOINTS.LEAD_SOURCE.SELECT_BOX}
                value={f.leadSourceId}
                onChange={(v) => setF({ ...f, leadSourceId: v })}
                placeholder="Mọi nguồn"
              />
            </Field>
            <Field label="Khu vực">
              <RemoteSelect
                url={API_ENDPOINTS.TERRITORY.SELECT_BOX}
                value={f.territoryId}
                onChange={(v) => setF({ ...f, territoryId: v })}
                placeholder="Mọi khu vực"
              />
            </Field>
            <Field label="Hàng quan tâm">
              <RemoteSelect
                url={API_ENDPOINTS.PRODUCT.SELECT_BOX}
                value={f.productId}
                onChange={(v) => setF({ ...f, productId: v })}
                placeholder="Mọi hàng"
              />
            </Field>
          </div>
          <Field label="Người nhận, theo thứ tự xoay vòng" required>
            <EmployeeSelect
              value=""
              placeholder="Thêm người nhận"
              onChange={(v) =>
                v &&
                !f.employeeIds.includes(v) &&
                setF({ ...f, employeeIds: [...f.employeeIds, v] })
              }
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {f.employeeIds.map((id) => (
              <span
                key={id}
                className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm"
              >
                {name(id)}
                <button
                  type="button"
                  aria-label={`Bỏ ${name(id)}`}
                  onClick={() =>
                    setF({
                      ...f,
                      employeeIds: f.employeeIds.filter((x) => x !== id),
                    })
                  }
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={f.isActive}
              onChange={(e) => setF({ ...f, isActive: e.target.checked })}
            />
            Đang dùng
          </label>
        </FormDialog>
      )}
    </div>
  );
}

const FORM0 = {
  id: "",
  name: "",
  leadSourceId: "",
  campaignId: "",
  consentText: "",
  consentChannels: [] as string[],
  isActive: true,
};
const CHANNELS = [...opts(SEND_CHANNEL), { label: "Gọi điện", value: "call" }];

function WebFormTab() {
  const { data, isLoading } = useGet<any>(FORMS);
  const { data: campaigns } = usePaged<any>(`${API}/campaigns/pagination`, {
    skip: 0,
    take: 100,
  });
  const act = useAct([[FORMS]]);
  const [f, setF] = useState<typeof FORM0 | null>(null);
  const [embed, setEmbed] = useState<any>(null);
  const url =
    embed && `${API_ROUTES.BASE_URL}/api/public/forms/${embed.formKey}`;
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Biểu mẫu", width: 240 },
    { field: "submissionCount", header: "Lượt gửi", width: 100 },
    {
      field: "consentChannels",
      header: "Kênh xin đồng ý",
      width: 220,
      body: (r) =>
        r.consentChannels
          .map((c: string) => CHANNELS.find((x) => x.value === c)?.label)
          .join(", ") || "Không xin",
    },
    {
      field: "isActive",
      header: "Trạng thái",
      width: 130,
      body: (r) => <ActiveTag isActive={r.isActive} />,
    },
    {
      field: "embed",
      header: "Gắn vào web",
      width: 140,
      body: (r) => (
        <Button size="sm" variant="outline" onClick={() => setEmbed(r)}>
          Lấy mã
        </Button>
      ),
    },
  ];
  const html =
    embed &&
    `<form id="crm-form">
  <input name="fullName" placeholder="Họ tên" required>
  <input name="phone" placeholder="Điện thoại">
  <input name="email" type="email" placeholder="Email">
  <textarea name="need" placeholder="Bạn cần gì?"></textarea>
  <input name="website" style="display:none" tabindex="-1" autocomplete="off">${
    embed.consentText
      ? `\n  <label><input name="consent" type="checkbox"> ${embed.consentText}</label>`
      : ""
  }
  <button>Gửi</button>
</form>
<script>
document.getElementById("crm-form").onsubmit = async function (e) {
  e.preventDefault();
  var d = Object.fromEntries(new FormData(this));
  Object.keys(d).forEach(function (k) { if (d[k] === "") delete d[k]; });
  d.consent = !!(this.consent && this.consent.checked);
  var r = await fetch("${url}", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(d),
  });
  alert(r.ok ? "Cảm ơn bạn, chúng tôi sẽ liên hệ sớm." : "Chưa gửi được, vui lòng thử lại.");
  if (r.ok) this.reset();
};
</script>`;
  return (
    <div className="p-3">
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có biểu mẫu"
        rowActions={[
          {
            key: "e",
            icon: <Edit className="size-3.5" />,
            tooltip: "Sửa",
            severity: "warning",
            onClick: (r) =>
              setF(
                Object.fromEntries(
                  Object.keys(FORM0).map((k) => [k, r[k] ?? ""]),
                ) as typeof FORM0,
              ),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button size="sm" onClick={() => setF(FORM0)}>
              <Plus className="size-3.5" /> Tạo biểu mẫu
            </Button>
          ),
        }}
      />
      {f && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setF(null)}
          title={f.id ? "Sửa biểu mẫu" : "Tạo biểu mẫu"}
          disabled={
            !f.name.trim() ||
            !f.leadSourceId ||
            (f.consentChannels.length > 0 && !f.consentText.trim())
          }
          onSubmit={() =>
            act.mutate({
              method: f.id ? "patch" : "post",
              url: `${FORMS}${f.id ? `/${f.id}` : ""}`,
              body: {
                name: f.name,
                leadSourceId: f.leadSourceId,
                campaignId: f.campaignId || undefined,
                consentText: f.consentText || undefined,
                consentChannels: f.consentChannels,
                isActive: f.isActive,
              },
            })
          }
        >
          <Field label="Tên biểu mẫu" required>
            <Input
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </Field>
          <Field label="Nguồn tiềm năng" required>
            <RemoteSelect
              url={API_ENDPOINTS.LEAD_SOURCE.SELECT_BOX}
              value={f.leadSourceId}
              onChange={(v) => setF({ ...f, leadSourceId: v })}
            />
          </Field>
          <Field label="Chiến dịch">
            <NativeSelect
              value={f.campaignId}
              onChange={(v) => setF({ ...f, campaignId: v })}
              options={campaigns.map((c) => ({
                value: c.id,
                label: `${c.code} - ${c.name}`,
              }))}
              placeholder="Không gắn"
            />
          </Field>
          <Field
            label="Xin đồng ý nhận quảng cáo qua"
            hint="Khách tự tích ô thì mới ghi nhận đồng ý."
          >
            <div className="flex flex-wrap gap-4">
              {CHANNELS.map((c) => (
                <label
                  key={c.value}
                  className="flex items-center gap-1 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={f.consentChannels.includes(c.value)}
                    onChange={(e) =>
                      setF({
                        ...f,
                        consentChannels: e.target.checked
                          ? [...f.consentChannels, c.value]
                          : f.consentChannels.filter((x) => x !== c.value),
                      })
                    }
                  />
                  {c.label}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Câu xin đồng ý" required={f.consentChannels.length > 0}>
            <Textarea
              value={f.consentText}
              onChange={(e) => setF({ ...f, consentText: e.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={f.isActive}
              onChange={(e) => setF({ ...f, isActive: e.target.checked })}
            />
            Đang nhận
          </label>
        </FormDialog>
      )}
      <FormDialog
        open={!!embed}
        onOpenChange={(o) => !o && setEmbed(null)}
        title="Gắn vào trang web"
        description="Dán đoạn mã này vào trang web. Người gửi thành tiềm năng mới, tự chia theo quy tắc."
        wide
      >
        <Textarea
          readOnly
          className="h-80 font-mono text-xs"
          value={html ?? ""}
          onFocus={(e) => e.target.select()}
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => void navigator.clipboard?.writeText(html ?? "")}
        >
          Sao chép
        </Button>
      </FormDialog>
    </div>
  );
}

/** Chấm điểm, chia tiềm năng và biểu mẫu web (NV-02). */
export default function LeadSettingPage() {
  return (
    <BaseView
      tabs={[
        { key: "a", title: "Chia tiềm năng", content: <AssignmentTab /> },
        { key: "s", title: "Chấm điểm", content: <ScoringTab /> },
        { key: "f", title: "Biểu mẫu web", content: <WebFormTab /> },
      ]}
    />
  );
}
