import { ROUTES } from "@/common/constants";
import { BLOCK_REASON, enumLabel } from "@/common/enums";
import {
  API,
  dmyhm,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  QuickFilters,
  RemoteSelect,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Eye, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const EP = `${API}/nps-surveys`;
const LIST = `${EP}/pagination`;
const DETAIL =
  ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path;
const CHANNELS = [
  { value: "email", label: "Email" },
  { value: "sms", label: "SMS" },
  { value: "zalo", label: "Zalo" },
];
const STATUS: Record<string, string> = {
  draft: "Bản nháp",
  sending: "Đang gửi",
  done: "Đã gửi xong",
};
const INVITE: Record<string, string> = {
  pending: "Chờ gửi",
  sent: "Đã gửi, chưa trả lời",
  blocked: "Không gửi được",
  answered: "Đã trả lời",
};
const blockLabel = (code: string) =>
  code === "provider_error"
    ? "nhà cung cấp lỗi"
    : enumLabel(BLOCK_REASON, code).toLowerCase();
const nps = (n?: number | null) =>
  n === null || n === undefined ? "Chưa có" : n > 0 ? `+${n}` : String(n);

const blank = {
  name: "",
  question:
    "Bạn sẵn lòng giới thiệu chúng tôi cho bạn bè, đồng nghiệp đến mức nào?",
  channel: "email",
  message:
    "Chào {ten}, mời bạn dành một phút đánh giá dịch vụ của chúng tôi tại {duong_dan}. Cảm ơn bạn.",
  customerGroupId: "",
  boughtWithinMonths: "12",
  cooldownDays: "90",
  lowScore: "6",
};

function SurveyForm({ row, onClose }: { row: any; onClose: () => void }) {
  const [f, setF] = useState<typeof blank>(
    () =>
      Object.fromEntries(
        Object.entries(blank).map(([k, v]) => [k, String(row[k] ?? v)]),
      ) as typeof blank,
  );
  const set = (v: Partial<typeof blank>) => setF({ ...f, ...v });
  const act = useAct([[LIST]]);
  const body = {
    ...f,
    customerGroupId: f.customerGroupId || null,
    boughtWithinMonths: Number(f.boughtWithinMonths),
    cooldownDays: Number(f.cooldownDays),
    lowScore: Number(f.lowScore),
  };
  const who = [
    body.channel,
    body.customerGroupId,
    body.boughtWithinMonths,
    body.cooldownDays,
  ];
  // Máy chủ kiểm tra cả phiếu, nên khi đếm thì gửi chữ mẫu cho phần chưa điền.
  const count = useQuery<any>({
    queryKey: [`${EP}/preview`, ...who],
    queryFn: () =>
      rootApiService.post(`${EP}/preview`, {
        ...body,
        name: "x",
        question: "x",
        message: "{duong_dan}",
      }),
  });
  const c = count.data?.data;
  const noLink = !f.message.includes("{duong_dan}");
  return (
    <FormDialog
      open
      wide
      onOpenChange={onClose}
      title={row.id ? "Sửa khảo sát" : "Khảo sát mới"}
      description="Lưu thành bản nháp. Tin chỉ gửi đi sau khi bạn bấm Gửi ở danh sách."
      submitText="Lưu bản nháp"
      disabled={!f.name.trim() || !f.question.trim() || noLink}
      onSubmit={() =>
        act.mutate({
          method: row.id ? "put" : "post",
          url: row.id ? `${EP}/${row.id}` : EP,
          body,
        })
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Tên đợt" required hint="Là tiêu đề nếu gửi bằng email">
          <Input
            maxLength={255}
            value={f.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field label="Gửi qua">
          <NativeSelect
            value={f.channel}
            options={CHANNELS}
            onChange={(v) => set({ channel: v || "email" })}
          />
        </Field>
      </div>
      <Field label="Câu hỏi" required>
        <Input
          maxLength={500}
          value={f.question}
          onChange={(e) => set({ question: e.target.value })}
        />
      </Field>
      <Field
        label="Nội dung tin"
        required
        hint={
          noLink ? (
            <span className="text-red-600">
              Tin phải có {"{duong_dan}"} để khách mở được khảo sát
            </span>
          ) : (
            "{ten} thay bằng tên khách, {duong_dan} thay bằng đường dẫn riêng của khách"
          )
        }
      >
        <Textarea
          rows={3}
          maxLength={2000}
          value={f.message}
          onChange={(e) => set({ message: e.target.value })}
        />
      </Field>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Nhóm khách">
          <RemoteSelect
            url={`${API}/customer-groups/select-box`}
            value={f.customerGroupId}
            placeholder="Mọi nhóm"
            onChange={(customerGroupId) => set({ customerGroupId })}
          />
        </Field>
        <Field label="Có mua trong (tháng)" hint="0 là không lọc">
          <Input
            type="number"
            min={0}
            max={60}
            value={f.boughtWithinMonths}
            onChange={(e) => set({ boughtWithinMonths: e.target.value })}
          />
        </Field>
        <Field label="Bỏ qua khách đã hỏi trong (ngày)">
          <Input
            type="number"
            min={0}
            max={730}
            value={f.cooldownDays}
            onChange={(e) => set({ cooldownDays: e.target.value })}
          />
        </Field>
        <Field
          label="Tạo việc gọi lại khi điểm từ"
          hint="Từ mức này trở xuống, người phụ trách có việc trong 24 giờ"
        >
          <Input
            type="number"
            min={0}
            max={8}
            value={f.lowScore}
            onChange={(e) => set({ lowScore: e.target.value })}
          />
        </Field>
      </div>
      <p className="rounded-md bg-muted p-2 text-sm" aria-live="polite">
        {c
          ? `${c.total} khách khớp điều kiện, ${c.reachable} khách có ${f.channel === "email" ? "email" : "số điện thoại"}.`
          : "Đang đếm khách…"}
      </p>
    </FormDialog>
  );
}

function Result({ id, onBack }: { id: string; onBack: () => void }) {
  const { data } = useGet<any>(`${EP}/${id}`);
  const s = data?.data;
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [group, setGroup] = useState("answered");
  const where =
    group === "answered" || group === "blocked" ? { status: group } : { group };
  const url = `${EP}/${id}/responses/pagination`;
  const q = usePaged<any>(url, { ...page, where });
  const act = useAct([[LIST], [`${EP}/${id}`], [url]]);
  if (!s) return null;
  const st = s.stats;
  const columns: TableColumn<any>[] = [
    {
      field: "customer",
      header: "Khách",
      width: 240,
      body: (r) => (
        <Link
          className="text-primary hover:underline"
          to={DETAIL.replace(":id", r.customerId)}
        >
          {r.customer?.name}
        </Link>
      ),
    },
    {
      field: "score",
      header: "Điểm",
      width: 80,
      body: (r) =>
        r.score === null || r.score === undefined ? (
          ""
        ) : (
          <b
            className={
              r.score <= 6
                ? "text-red-600"
                : r.score >= 9
                  ? "text-green-700"
                  : ""
            }
          >
            {r.score}
          </b>
        ),
    },
    { field: "comment", header: "Lý do", width: 360 },
    {
      field: "status",
      header: "Trạng thái",
      width: 220,
      body: (r) =>
        INVITE[r.status] +
        (r.status === "blocked" && r.blockReason
          ? `: ${blockLabel(r.blockReason)}`
          : ""),
    },
    {
      field: "answeredAt",
      header: "Trả lời lúc",
      width: 150,
      body: (r) => (r.answeredAt ? dmyhm(r.answeredAt) : ""),
    },
  ];
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="size-3.5" /> Danh sách
        </Button>
        <b>{s.name}</b>
        <span className="text-sm text-muted-foreground">
          {STATUS[s.status]}
        </span>
        {s.status === "sending" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm(`Bỏ ${st.pending} tin chưa gửi?`))
                void act
                  .mutate({ method: "put", url: `${EP}/${id}/stop` })
                  .catch(() => undefined);
            }}
          >
            Ngừng gửi
          </Button>
        )}
      </div>
      <StatTiles
        items={[
          { label: "Điểm NPS", value: nps(st.nps) },
          {
            label: "Trả lời / đã gửi",
            value: `${st.answered} / ${st.sent}`,
          },
          { label: "Chờ gửi", value: st.pending },
          { label: "Không gửi được", value: st.blocked },
        ]}
      />
      {s.groups.length > 1 && (
        <table className="mb-3 w-full max-w-xl text-sm">
          <thead>
            <tr className="border-b text-left text-muted-foreground">
              <th className="py-1 font-medium">Nhóm khách</th>
              <th className="font-medium">Trả lời</th>
              <th className="font-medium">NPS</th>
            </tr>
          </thead>
          <tbody>
            {s.groups.map((g: any) => (
              <tr key={g.name} className="border-b">
                <td className="py-1">{g.name}</td>
                <td>{g.total}</td>
                <td>{nps(g.nps)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có khách nào"
        toolbar={
          <QuickFilters
            value={group}
            onChange={(g) => {
              setGroup(g);
              setPage({ ...page, skip: 0 });
            }}
            items={[
              ["answered", "Đã trả lời"],
              ["detractor", "Không hài lòng (0–6)"],
              ["passive", "Tạm được (7–8)"],
              ["promoter", "Hài lòng (9–10)"],
              ["blocked", "Không gửi được"],
            ]}
          />
        }
      />
    </>
  );
}

/** Khảo sát mức sẵn lòng giới thiệu, NPS (K-11). */
export default function NpsPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const q = usePaged<any>(LIST, page);
  const act = useAct([[LIST]]);
  const [row, setRow] = useState<any>(null);
  const [view, setView] = useState<string | null>(null);
  const run = (method: "put" | "delete", url: string) =>
    void act.mutate({ method, url }).catch(() => undefined);
  if (view)
    return (
      <BaseView>
        <Result id={view} onBack={() => setView(null)} />
      </BaseView>
    );
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Tên đợt", width: 260 },
    {
      field: "status",
      header: "Trạng thái",
      width: 130,
      body: (r) => STATUS[r.status],
    },
    {
      field: "channel",
      header: "Kênh",
      width: 90,
      body: (r) => CHANNELS.find((c) => c.value === r.channel)?.label,
    },
    {
      field: "sent",
      header: "Trả lời / đã gửi",
      width: 150,
      body: (r) =>
        r.status === "draft" ? "" : `${r.stats.answered} / ${r.stats.sent}`,
    },
    {
      field: "nps",
      header: "NPS",
      width: 100,
      body: (r) => (r.status === "draft" ? "" : <b>{nps(r.stats.nps)}</b>),
    },
    {
      field: "startedAt",
      header: "Bắt đầu gửi",
      width: 150,
      body: (r) => (r.startedAt ? dmyhm(r.startedAt) : ""),
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Chưa có khảo sát nào"
        toolbar={
          <Button onClick={() => setRow({})}>
            <Plus className="size-4" /> Khảo sát mới
          </Button>
        }
        actions={[
          {
            key: "view",
            icon: <Eye className="size-3.5" />,
            tooltip: "Kết quả",
            visible: (r) => r.status !== "draft",
            onClick: (r) => setView(r.id),
          },
          {
            key: "start",
            icon: <Send className="size-3.5" />,
            tooltip: "Gửi",
            visible: (r) => r.status === "draft",
            onClick: (r) => {
              if (
                confirm(
                  `Gửi khảo sát "${r.name}" cho khách? Tin đã gửi không thu lại được.`,
                )
              )
                run("put", `${EP}/${r.id}/start`);
            },
          },
          {
            key: "edit",
            icon: <Pencil className="size-3.5" />,
            tooltip: "Sửa",
            visible: (r) => r.status === "draft",
            onClick: (r) => setRow(r),
          },
          {
            key: "delete",
            icon: <Trash2 className="size-3.5" />,
            tooltip: "Xóa",
            visible: (r) => r.status === "draft",
            onClick: (r) => {
              if (confirm(`Xóa khảo sát "${r.name}"?`))
                run("delete", `${EP}/${r.id}`);
            },
          },
        ]}
      />
      {row && <SurveyForm row={row} onClose={() => setRow(null)} />}
    </BaseView>
  );
}
