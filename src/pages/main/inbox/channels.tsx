import {
  API,
  EmployeeSelect,
  Field,
  FormDialog,
  RemoteSelect,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useQuery } from "@tanstack/react-query";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { CHANNEL_TYPE } from "./constants";

const EP = `${API}/chat-channels`;

function Staff({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const { data } = useQuery<any[]>({
    queryKey: ["employee-select"],
    queryFn: () => rootApiService.get(`${API}/employees/select-box`),
  });
  return (
    <Field
      label="Người nhận hội thoại mới"
      hint="Chia lần lượt theo thứ tự này. Khách đã có người phụ trách thì vào thẳng người đó. Để trống thì hội thoại chờ người nhận."
    >
      <div className="flex flex-wrap gap-1">
        {value.map((id) => (
          <button
            key={id}
            type="button"
            title="Bấm để bỏ"
            className="rounded-md border bg-muted px-2 py-0.5 text-xs"
            onClick={() => onChange(value.filter((x) => x !== id))}
          >
            {data?.find((x) => x.value === id)?.label ?? "…"} ✕
          </button>
        ))}
      </div>
      <EmployeeSelect
        value=""
        placeholder="Thêm người"
        onChange={(v) => v && !value.includes(v) && onChange([...value, v])}
      />
    </Field>
  );
}

function CampaignSelect({
  value,
  onChange,
}: {
  value?: string | null;
  onChange: (v: string) => void;
}) {
  const url = `${API}/campaigns/pagination`;
  const { data } = useQuery<any>({
    queryKey: [url, "select"],
    queryFn: () => rootApiService.post(url, { skip: 0, take: 200, where: {} }),
  });
  return (
    <select
      className="h-9 rounded-md border bg-background px-2 text-sm"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">Không gắn chiến dịch</option>
      {(data?.data ?? []).map((c: any) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}

function ChannelForm({
  type,
  item,
  onClose,
}: {
  type: "facebook" | "zalo" | "web";
  item?: any;
  onClose: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [token, setToken] = useState("");
  const [employeeIds, setEmployeeIds] = useState<string[]>(
    item?.employeeIds ?? [],
  );
  const [c, setC] = useState<any>({
    greeting: "Chào bạn, bạn cần tư vấn gì ạ?",
    color: "#2563eb",
    askPhone: true,
    leadForms: [],
    ...item?.config,
  });
  const act = useAct([[EP]]);
  const forms: any[] = c.leadForms ?? [];
  const config =
    type === "web"
      ? { greeting: c.greeting, color: c.color, askPhone: c.askPhone }
      : type === "facebook"
        ? {
            leadSourceId: c.leadSourceId || null,
            campaignId: c.campaignId || null,
            leadForms: forms.filter((x) => x.formId && x.campaignId),
          }
        : undefined;
  const connecting = type === "facebook" && !item;
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={
        item
          ? `Cấu hình ${item.name}`
          : type === "web"
            ? "Thêm ô chat website"
            : "Nối trang Facebook"
      }
      disabled={connecting ? !token.trim() : !name.trim()}
      submitText={connecting ? "Nối trang" : "Lưu"}
      onSubmit={async () => {
        if (item && token.trim())
          await act.mutate({
            method: "post",
            url: `${EP}/facebook`,
            body: { pageAccessToken: token },
            timeout: 40_000,
          });
        await act.mutate(
          item
            ? {
                method: "put",
                url: `${EP}/${item.id}`,
                body: { name, employeeIds, config },
              }
            : connecting
              ? {
                  method: "post",
                  url: `${EP}/facebook`,
                  body: { pageAccessToken: token, employeeIds, config },
                  timeout: 40_000,
                }
              : {
                  method: "post",
                  url: `${EP}/web`,
                  body: { name, employeeIds, config },
                },
        );
      }}
    >
      {!connecting && (
        <Field label="Tên hiển thị" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
      )}
      {type === "facebook" && (
        <Field
          label={item ? "Mã truy cập trang mới" : "Mã truy cập trang"}
          required={!item}
          hint={
            item
              ? "Chỉ điền khi kênh mất kết nối hoặc muốn đổi mã."
              : "Tạo mã dài hạn của trang ở Meta Business. Mã được mã hóa khi lưu và không hiện lại."
          }
        >
          <Input
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </Field>
      )}
      <Staff value={employeeIds} onChange={setEmployeeIds} />
      {type === "facebook" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label="Nguồn cho khách từ biểu mẫu quảng cáo"
              hint="Chưa chọn thì khách được giữ lại, chọn xong sẽ vào tiềm năng."
            >
              <RemoteSelect
                url={`${API}/lead-sources/select-box`}
                value={c.leadSourceId ?? ""}
                onChange={(leadSourceId) => setC({ ...c, leadSourceId })}
              />
            </Field>
            <Field label="Chiến dịch mặc định">
              <CampaignSelect
                value={c.campaignId}
                onChange={(campaignId) => setC({ ...c, campaignId })}
              />
            </Field>
          </div>
          <Field
            label="Chiến dịch riêng theo biểu mẫu"
            hint="Điền mã biểu mẫu của Facebook khi mỗi biểu mẫu thuộc một chiến dịch khác nhau."
          >
            {forms.map((x, i) => {
              const set = (p: object) =>
                setC({
                  ...c,
                  leadForms: forms.map((y, j) =>
                    j === i ? { ...y, ...p } : y,
                  ),
                });
              return (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder="Mã biểu mẫu"
                    value={x.formId}
                    onChange={(e) => set({ formId: e.target.value })}
                  />
                  <CampaignSelect
                    value={x.campaignId}
                    onChange={(campaignId) => set({ campaignId })}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Bỏ dòng"
                    onClick={() =>
                      setC({ ...c, leadForms: forms.filter((_, j) => j !== i) })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              );
            })}
            <Button
              size="sm"
              variant="outline"
              className="self-start"
              onClick={() =>
                setC({
                  ...c,
                  leadForms: [...forms, { formId: "", campaignId: "" }],
                })
              }
            >
              <Plus className="size-3.5" /> Thêm biểu mẫu
            </Button>
          </Field>
        </>
      )}
      {type === "web" && (
        <>
          <Field label="Lời chào">
            <Textarea
              maxLength={500}
              value={c.greeting}
              onChange={(e) => setC({ ...c, greeting: e.target.value })}
            />
          </Field>
          <Field label="Màu">
            <input
              type="color"
              className="h-9 w-16"
              value={c.color}
              onChange={(e) => setC({ ...c, color: e.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={c.askPhone}
              onChange={(e) => setC({ ...c, askPhone: e.target.checked })}
            />
            Hỏi số điện thoại khi bắt đầu
          </label>
        </>
      )}
    </FormDialog>
  );
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="text-sm">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="flex items-start gap-2">
        <code className="min-w-0 flex-1 break-all rounded bg-muted px-2 py-1 text-xs">
          {value}
        </code>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            void navigator.clipboard.writeText(value).then(() => setDone(true))
          }
        >
          <Copy className="size-3.5" /> {done ? "Đã chép" : "Chép"}
        </Button>
      </div>
    </div>
  );
}

/** Nối trang Facebook, Zalo OA và ô chat website vào hộp thư chung. */
export default function ChatChannelPage() {
  const { data, isLoading } = useGet<any>(EP);
  const act = useAct([[EP]]);
  const [form, setForm] = useState<{
    type: "facebook" | "zalo" | "web";
    item?: any;
  } | null>(null);
  const [drop, setDrop] = useState<any>(null);
  const rows: any[] = data?.data ?? [];
  const setup = data?.setup;
  const zalo = async () => {
    try {
      const r: any = await rootApiService.post(`${EP}/zalo/connect`, {});
      window.location.assign(r.data.url);
    } catch {
      /* lỗi đã hiện bằng thông báo */
    }
  };
  return (
    <BaseView isLoading={isLoading}>
      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          disabled={!setup?.facebook}
          onClick={() => setForm({ type: "facebook" })}
        >
          <Plus className="size-4" /> Nối trang Facebook
        </Button>
        <Button disabled={!setup?.zalo} onClick={() => void zalo()}>
          <Plus className="size-4" /> Nối Zalo OA
        </Button>
        <Button variant="outline" onClick={() => setForm({ type: "web" })}>
          <Plus className="size-4" /> Thêm ô chat website
        </Button>
      </div>
      {setup && (!setup.facebook || !setup.zalo) && (
        <p className="mb-4 text-sm text-muted-foreground">
          Chưa nối được{" "}
          {[!setup.facebook && "Facebook", !setup.zalo && "Zalo"]
            .filter(Boolean)
            .join(" và ")}{" "}
          vì máy chủ chưa có khóa ứng dụng. Các bước nằm trong tệp
          VIEC_CAN_LAM_TAY.md.
        </p>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((c) => (
          <section
            key={c.id}
            className="flex flex-col gap-2 rounded-lg border p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{c.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {CHANNEL_TYPE[c.channelType]},{" "}
                  {!c.isActive
                    ? "đang tạm dừng"
                    : c.status === "expired"
                      ? "mất kết nối"
                      : "đang nhận tin"}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setForm({ type: c.channelType, item: c })}
                >
                  <Pencil className="size-3.5" /> Cấu hình
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Ngắt ${c.name}`}
                  onClick={() => setDrop(c)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
            {c.status === "expired" && (
              <p className="text-sm text-red-600">
                {c.lastError}.{" "}
                {c.channelType === "zalo"
                  ? "Bấm Nối Zalo OA để cấp quyền lại."
                  : "Mở Cấu hình và dán mã truy cập mới."}
              </p>
            )}
            {c.pending > 0 && (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                {c.pending} tin hoặc khách đang chờ xử lý: {c.pendingError}
              </p>
            )}
            {c.channelType === "web" && (
              <CopyLine
                label="Dán đoạn này vào website, trước thẻ đóng body"
                value={`<script src="${setup.widget}" data-key="${c.externalId}" async></script>`}
              />
            )}
          </section>
        ))}
      </div>
      {!rows.length && (
        <p className="text-sm text-muted-foreground">
          Chưa có kênh nào. Nối kênh xong, tin của khách sẽ vào Hộp thư chung.
        </p>
      )}
      {setup && (
        <details className="mt-6 max-w-3xl">
          <summary className="cursor-pointer text-sm font-medium">
            Địa chỉ khai báo ở Meta và Zalo
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            <CopyLine label="Webhook Facebook" value={setup.facebookWebhook} />
            <CopyLine label="Webhook Zalo" value={setup.zaloWebhook} />
            <CopyLine
              label="Địa chỉ chuyển về của Zalo"
              value={setup.zaloCallback}
            />
          </div>
        </details>
      )}
      {form && (
        <ChannelForm
          type={form.type}
          item={form.item}
          onClose={() => setForm(null)}
        />
      )}
      {drop && (
        <FormDialog
          open
          onOpenChange={() => setDrop(null)}
          title={`Ngắt ${drop.name}?`}
          description="Kênh ngừng nhận và gửi tin. Hội thoại cũ vẫn xem được."
          submitText="Ngắt kênh"
          onSubmit={() =>
            act.mutate({ method: "delete", url: `${EP}/${drop.id}` })
          }
        >
          {null}
        </FormDialog>
      )}
    </BaseView>
  );
}
