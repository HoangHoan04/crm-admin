import {
  API,
  CannedPicker,
  useAiStatus,
  dmyhm,
  EmployeeSelect,
  Field,
  FormDialog,
  NativeSelect,
  RemoteSelect,
  SubjectPicker,
} from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Check,
  Loader2,
  Paperclip,
  RotateCcw,
  Send,
  StickyNote,
  UserPlus,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CHANNEL_TYPE } from "./constants";

const EP = `${API}/inbox`;
const LIST = `${EP}/pagination`;
const COUNTS = `${EP}/counts`;

const when = (d: string) => {
  const x = dayjs(d);
  return x.isSame(dayjs(), "day") ? x.format("HH:mm") : x.format("DD/MM");
};

function Conversations({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const [f, setF] = useState({
    assigned: "",
    channelId: "",
    status: "open",
    keyword: "",
  });
  const [take, setTake] = useState(30);
  const channels = useGet<{ data: any[] }>(`${EP}/channels`).data?.data ?? [];
  const counts = useQuery<any>({
    queryKey: [COUNTS],
    queryFn: () => rootApiService.get(COUNTS),
    refetchInterval: 10_000,
  }).data?.data;
  const params = {
    skip: 0,
    take,
    where: Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
  };
  const q = useQuery<any>({
    queryKey: [LIST, params],
    queryFn: () => rootApiService.post(LIST, params),
    refetchInterval: 10_000,
    placeholderData: keepPreviousData,
  });
  const rows: any[] = q.data?.data ?? [];
  const tabs = [
    { key: "", label: "Tất cả", n: counts?.all },
    { key: "mine", label: "Của tôi", n: counts?.mine },
    { key: "none", label: "Chưa ai nhận", n: counts?.none },
  ];
  return (
    <div className="flex h-full min-h-0 flex-col border-r">
      <div className="flex flex-col gap-2 border-b p-3">
        <div className="flex gap-1" role="group" aria-label="Lọc người nhận">
          {tabs.map((t) => (
            <Button
              key={t.key}
              size="sm"
              variant={f.assigned === t.key ? "default" : "ghost"}
              aria-pressed={f.assigned === t.key}
              onClick={() => setF({ ...f, assigned: t.key })}
            >
              {t.label}
              {t.n > 0 && (
                <span className="rounded-full bg-red-600 px-1.5 text-[11px] text-white">
                  {t.n}
                </span>
              )}
            </Button>
          ))}
        </div>
        <Input
          placeholder="Tìm tên khách hoặc số điện thoại"
          value={f.keyword}
          onChange={(e) => setF({ ...f, keyword: e.target.value })}
        />
        <div className="grid grid-cols-2 gap-2">
          <NativeSelect
            value={f.channelId}
            onChange={(channelId) => setF({ ...f, channelId })}
            placeholder="Mọi kênh"
            options={channels.map((c) => ({ value: c.id, label: c.name }))}
          />
          <NativeSelect
            value={f.status}
            onChange={(status) => setF({ ...f, status })}
            placeholder="Mọi trạng thái"
            options={[
              { value: "open", label: "Đang mở" },
              { value: "closed", label: "Đã đóng" },
            ]}
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {rows.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-current={c.id === selected}
            onClick={() => onSelect(c.id)}
            className={`block w-full border-b px-3 py-2 text-left hover:bg-muted ${c.id === selected ? "bg-muted" : ""}`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <span
                className={`truncate text-sm ${c.unreadCount ? "font-bold" : "font-medium"}`}
              >
                {c.customer?.name ?? c.displayName}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {when(c.lastMessageAt)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`truncate text-sm ${c.unreadCount ? "" : "text-muted-foreground"}`}
              >
                {c.lastMessageText}
              </span>
              {c.unreadCount > 0 && (
                <span
                  className="shrink-0 rounded-full bg-red-600 px-1.5 text-[11px] text-white"
                  aria-label={`${c.unreadCount} tin chưa đọc`}
                >
                  {c.unreadCount}
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {CHANNEL_TYPE[c.channel?.channelType]}, {c.channel?.name}
            </div>
          </button>
        ))}
        {!q.isLoading && !rows.length && (
          <p className="p-4 text-sm text-muted-foreground">
            Không có hội thoại nào khớp bộ lọc.
          </p>
        )}
        {(q.data?.total ?? 0) > rows.length && (
          <Button
            variant="ghost"
            className="w-full"
            onClick={() => setTake(take + 30)}
          >
            Xem thêm
          </Button>
        )}
      </div>
    </div>
  );
}

function Message({ m }: { m: any }) {
  const out = m.direction === "out";
  const note = m.direction === "note";
  return (
    <div
      className={`flex flex-col ${out || note ? "items-end" : "items-start"}`}
    >
      <div
        className={`max-w-[80%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ${
          note
            ? "border border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
            : out
              ? "bg-primary text-primary-foreground"
              : "bg-muted"
        }`}
      >
        {note && <div className="text-xs font-semibold">Ghi chú nội bộ</div>}
        {m.text}
        {m.attachments?.map((a: any, i: number) =>
          a.url ? (
            a.type === "image" || a.type === "sticker" ? (
              <a key={i} href={a.url} target="_blank" rel="noreferrer">
                <img
                  src={a.url}
                  alt={a.name ?? "Hình khách gửi"}
                  className="mt-1 max-h-60 rounded"
                />
              </a>
            ) : (
              <a
                key={i}
                href={a.url}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex items-center gap-1 underline"
              >
                <Paperclip className="size-3.5" /> {a.name || "Tệp đính kèm"}
              </a>
            )
          ) : (
            <div key={i} className="italic">
              [Tệp đính kèm không xem được ở đây]
            </div>
          ),
        )}
      </div>
      <div className="mt-0.5 text-xs text-muted-foreground">
        {m.senderName ? `${m.senderName}, ` : ""}
        {dmyhm(m.sentAt)}
        {m.status === "sending" && ", đang gửi"}
      </div>
      {m.status === "failed" && (
        <div className="text-xs text-red-600">Chưa gửi được: {m.error}</div>
      )}
    </div>
  );
}

function LeadDialog({
  conv,
  act,
  onClose,
}: {
  conv: any;
  act: ReturnType<typeof useAct>;
  onClose: () => void;
}) {
  const [f, setF] = useState({
    fullName: conv.displayName,
    phone: conv.phone ?? "",
    need: "",
    leadSourceId: "",
  });
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Tạo tiềm năng từ hội thoại"
      submitText="Tạo tiềm năng"
      disabled={!f.fullName || !f.leadSourceId}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${EP}/${conv.id}/lead`,
          body: { ...f, phone: f.phone || undefined },
        })
      }
    >
      <Field label="Họ tên" required>
        <Input
          value={f.fullName}
          onChange={(e) => setF({ ...f, fullName: e.target.value })}
        />
      </Field>
      <Field label="Số điện thoại">
        <Input
          value={f.phone}
          onChange={(e) => setF({ ...f, phone: e.target.value })}
        />
      </Field>
      <Field label="Nguồn" required>
        <RemoteSelect
          url={`${API}/lead-sources/select-box`}
          value={f.leadSourceId}
          onChange={(leadSourceId) => setF({ ...f, leadSourceId })}
        />
      </Field>
      <Field label="Nhu cầu">
        <Textarea
          value={f.need}
          onChange={(e) => setF({ ...f, need: e.target.value })}
        />
      </Field>
    </FormDialog>
  );
}

function Side({
  conv,
  act,
  lastAsk,
}: {
  conv: any;
  act: ReturnType<typeof useAct>;
  /** Vài tin gần nhất của khách, để soạn báo giá. */
  lastAsk: string;
}) {
  const ai = useAiStatus()?.sales;
  const [dialog, setDialog] = useState<"lead" | "customer" | null>(null);
  const [pick, setPick] = useState<{ id: string; name: string } | null>(null);
  const put = (path: string, body?: unknown) =>
    act
      .mutate({ method: "put", url: `${EP}/${conv.id}/${path}`, body })
      .catch(() => undefined);
  const customers = (conv.suggestions ?? []).filter(
    (s: any) => s.source === "customer",
  );
  return (
    <aside className="flex flex-col gap-4 overflow-y-auto border-l p-4 text-sm">
      <Field label="Người phụ trách">
        <EmployeeSelect
          value={conv.assigneeEmployeeId ?? ""}
          placeholder="Chưa ai nhận"
          onChange={(v) => void put("assign", { employeeId: v || null })}
        />
      </Field>
      <div>
        <div className="mb-1 font-medium">Khách hàng</div>
        {conv.customerId ? (
          <div className="flex items-center justify-between gap-2">
            <Link
              className="text-primary underline"
              to={`/customers/list/detail/${conv.customerId}`}
            >
              {conv.customerCode} - {conv.customerName}
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void put("link", { type: "customer", id: null })}
            >
              Gỡ
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {customers.map((s: any) => (
              <div key={s.id} className="rounded-md border p-2">
                Trùng số điện thoại với {s.code} - {s.name}
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-1 w-full"
                  onClick={() =>
                    void put("link", { type: "customer", id: s.id })
                  }
                >
                  Gắn vào khách này
                </Button>
              </div>
            ))}
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDialog("customer")}
            >
              Gắn vào khách có sẵn
            </Button>
          </div>
        )}
      </div>
      {ai && conv.customerId && lastAsk && (
        <Link
          className="text-primary underline"
          to={`/sales/quotations/add?customerId=${conv.customerId}`}
          state={{ message: lastAsk }}
        >
          Soạn báo giá từ tin nhắn này
        </Link>
      )}
      <div>
        <div className="mb-1 font-medium">Tiềm năng</div>
        {conv.leadId ? (
          <Link
            className="text-primary underline"
            to={`/sales/leads/detail/${conv.leadId}`}
          >
            {conv.leadCode} - {conv.leadName}
          </Link>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => setDialog("lead")}
          >
            <UserPlus className="size-3.5" /> Tạo tiềm năng
          </Button>
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted-foreground">Tên trên kênh</dt>
        <dd>{conv.displayName}</dd>
        <dt className="text-muted-foreground">Điện thoại</dt>
        <dd>{conv.phone ?? "Chưa có"}</dd>
        <dt className="text-muted-foreground">Kênh</dt>
        <dd>
          {CHANNEL_TYPE[conv.channelType]}, {conv.channelName}
        </dd>
      </dl>
      {dialog === "lead" && (
        <LeadDialog conv={conv} act={act} onClose={() => setDialog(null)} />
      )}
      {dialog === "customer" && (
        <FormDialog
          open
          onOpenChange={() => setDialog(null)}
          title="Gắn hội thoại vào khách hàng"
          submitText="Gắn"
          disabled={!pick}
          onSubmit={() =>
            act.mutate({
              method: "put",
              url: `${EP}/${conv.id}/link`,
              body: { type: "customer", id: pick!.id },
            })
          }
        >
          <SubjectPicker type="customer" value={pick} onChange={setPick} />
        </FormDialog>
      )}
    </aside>
  );
}

function Thread({ id, onBack }: { id: string; onBack: () => void }) {
  const url = `${EP}/${id}`;
  const msgUrl = `${url}/messages`;
  const detail = useQuery<any>({
    queryKey: [url],
    queryFn: () => rootApiService.get(url),
    refetchInterval: 15_000,
  });
  const recent = useQuery<any>({
    queryKey: [msgUrl],
    queryFn: () => rootApiService.get(msgUrl),
    refetchInterval: 4_000,
  });
  const [older, setOlder] = useState<{ rows: any[]; more: boolean } | null>(
    null,
  );
  const [text, setText] = useState("");
  const [mode, setMode] = useState<"send" | "note">("send");
  const keys = [[url], [msgUrl], [LIST], [COUNTS]];
  const act = useAct(keys);
  const sendAct = useAct(keys, undefined, true);
  const readAct = useAct([[LIST], [COUNTS], [url]], undefined, true);
  const end = useRef<HTMLDivElement>(null);
  const conv = detail.data?.data;
  const rows: any[] = recent.data?.data ?? [];
  const firstAt = rows[0]?.sentAt;
  // Tin cũ đã tải có thể trùng với trang mới nhất khi có tin mới đẩy lên.
  const all = [
    ...(older?.rows ?? []).filter((o) => !rows.some((r) => r.id === o.id)),
    ...rows,
  ];
  const lastId = rows.at(-1)?.id;
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [lastId]);

  const unread = conv?.unreadCount ?? 0;
  const read = readAct.mutate;
  useEffect(() => {
    if (unread > 0)
      read({ method: "put", url: `${url}/read` }).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unread, lastId, url]);

  const loadOlder = async () => {
    const before = all[0]?.sentAt ?? firstAt;
    const r: any = await rootApiService.get(
      `${msgUrl}?before=${encodeURIComponent(before)}`,
    );
    setOlder({ rows: [...r.data, ...(older?.rows ?? [])], more: r.hasMore });
  };
  const submit = async () => {
    if (!text.trim() || sendAct.isLoading) return;
    try {
      await sendAct.mutate({
        method: "post",
        url: `${url}/${mode}`,
        body: { text },
        timeout: 30_000,
      });
      setText("");
      setMode("send");
    } catch {
      void recent.refetch();
    }
  };

  if (detail.isLoading)
    return (
      <div className="flex items-center justify-center">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );
  if (!conv)
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Không mở được hội thoại này. Có thể hội thoại đã giao cho người khác.
      </div>
    );
  const blocked = !conv.channelActive
    ? "Kênh này đã ngắt nên không gửi tin được."
    : conv.channelStatus === "expired"
      ? "Kênh đang mất kết nối. Nhờ quản lý nối lại ở mục Kênh chat."
      : conv.replyWindow === "closed"
        ? "Khách nhắn đã quá 7 ngày, Facebook không cho gửi tin nữa. Hãy liên hệ khách bằng kênh khác."
        : null;
  const off = mode === "send" && !!blocked;
  const more = older ? older.more : recent.data?.hasMore;
  return (
    <div className="grid min-h-0 min-w-0 lg:grid-cols-[minmax(0,1fr)_270px]">
      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="flex items-center gap-2 border-b px-4 py-2">
          <Button
            size="icon"
            variant="ghost"
            className="md:hidden"
            aria-label="Về danh sách"
            onClick={onBack}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <h2 className="min-w-0 flex-1 truncate font-semibold">
            {conv.customerName ?? conv.displayName}
          </h2>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              void act
                .mutate({
                  method: "put",
                  url: `${url}/${conv.status === "open" ? "close" : "reopen"}`,
                })
                .catch(() => undefined)
            }
          >
            {conv.status === "open" ? (
              <>
                <Check className="size-3.5" /> Đóng hội thoại
              </>
            ) : (
              <>
                <RotateCcw className="size-3.5" /> Mở lại
              </>
            )}
          </Button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          {more && (
            <Button
              size="sm"
              variant="ghost"
              className="self-center"
              onClick={() => void loadOlder().catch(() => undefined)}
            >
              Xem tin cũ hơn
            </Button>
          )}
          {all.map((m) => (
            <Message key={m.id} m={m} />
          ))}
          <div ref={end} />
        </div>
        <div className="flex flex-col gap-2 border-t p-3">
          {blocked && (
            <p className="text-sm text-amber-700 dark:text-amber-400">
              {blocked}
            </p>
          )}
          <Textarea
            rows={3}
            maxLength={2000}
            value={text}
            disabled={off}
            className={
              mode === "note" ? "bg-amber-50 dark:bg-amber-950" : undefined
            }
            aria-label={mode === "note" ? "Ghi chú nội bộ" : "Tin trả lời"}
            placeholder={
              mode === "note"
                ? "Ghi chú cho đồng nghiệp, khách không thấy"
                : "Nhập tin trả lời. Enter để gửi, Shift + Enter để xuống dòng"
            }
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                void submit();
              }
            }}
          />
          <div className="flex justify-between gap-2">
            <Button
              size="sm"
              variant={mode === "note" ? "secondary" : "ghost"}
              aria-pressed={mode === "note"}
              onClick={() => setMode(mode === "note" ? "send" : "note")}
            >
              <StickyNote className="size-3.5" /> Ghi chú nội bộ
            </Button>
            <div className="mr-auto">
              <CannedPicker
                disabled={off}
                max={2000 - (text ? text.length + 1 : 0)}
                onPick={(t) => setText(text ? `${text}\n${t}` : t)}
              />
            </div>
            <Button
              size="sm"
              disabled={!text.trim() || off || sendAct.isLoading}
              onClick={() => void submit()}
            >
              {sendAct.isLoading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              {mode === "note" ? "Lưu ghi chú" : "Gửi"}
            </Button>
          </div>
        </div>
      </section>
      <div className="hidden min-h-0 lg:grid">
        <Side
          conv={conv}
          act={act}
          lastAsk={rows
            .filter((m) => m.direction === "in" && m.text)
            .slice(-5)
            .map((m) => m.text)
            .join("\n")}
        />
      </div>
    </div>
  );
}

/** K-05: hộp thư chung Facebook, Zalo, chat website. */
export default function InboxPage() {
  const [params, setParams] = useSearchParams();
  const id = params.get("id");
  const select = (v: string | null) => setParams(v ? { id: v } : {});
  return (
    <div className="grid h-full min-h-0 bg-card text-foreground md:grid-cols-[320px_minmax(0,1fr)]">
      <div className={`min-h-0 ${id ? "hidden md:block" : ""}`}>
        <Conversations selected={id} onSelect={select} />
      </div>
      {id ? (
        <Thread key={id} id={id} onBack={() => select(null)} />
      ) : (
        <div className="hidden items-center justify-center text-sm text-muted-foreground md:flex">
          Chọn một hội thoại để xem và trả lời.
        </div>
      )}
    </div>
  );
}
