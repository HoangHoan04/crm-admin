import { CALL_OUTCOME, opts } from "@/common/enums";
import { API, Field, FormDialog, money, NativeSelect } from "@/components/crm";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct } from "@/hooks/_api";
import dayjs from "dayjs";
import { useState } from "react";
import { Link } from "react-router-dom";

export const CALLS = `${API}/calls`;

/** Kết quả cuộc gọi: ghi vào hoạt động, hẹn gọi lại, rút đồng ý khi khách từ chối. */
export function OutcomeDialog({
  call,
  onClose,
  onDone,
}: {
  call: any;
  onClose: () => void;
  onDone?: () => void;
}) {
  const act = useAct([
    [`${CALLS}/pagination`],
    [`${CALLS}/live`],
    [`${API}/call-lists`],
  ]);
  const [openedAt] = useState(() => Date.now());
  const [f, setF] = useState({
    outcome: "",
    note: "",
    callbackAt: dayjs()
      .add(1, "day")
      .hour(9)
      .minute(0)
      .format("YYYY-MM-DDTHH:mm"),
    resolvedFirstCall: true,
    ticketId: "",
  });
  const tickets: any[] =
    call.lookup?.matches?.flatMap((m: any) => m.customer?.openTickets ?? []) ??
    [];
  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Kết quả gọi ${call.subjectName || call.phone}`}
      disabled={!f.outcome || (f.outcome === "callback" && !f.callbackAt)}
      onSubmit={async () => {
        await act.mutate({
          method: "put",
          url: `${CALLS}/${call.id}/outcome`,
          body: {
            outcome: f.outcome,
            note: f.note || undefined,
            callbackAt:
              f.outcome === "callback"
                ? new Date(f.callbackAt).toISOString()
                : undefined,
            resolvedFirstCall:
              call.direction === "inbound" ? f.resolvedFirstCall : undefined,
            ticketId: f.ticketId || undefined,
            wrapSeconds: Math.min(
              3600,
              Math.round((Date.now() - openedAt) / 1000),
            ),
          },
        });
        onDone?.();
      }}
    >
      <Field label="Kết quả" required>
        <NativeSelect
          value={f.outcome}
          onChange={(v) => setF({ ...f, outcome: v })}
          options={opts(CALL_OUTCOME)}
        />
      </Field>
      {f.outcome === "callback" && (
        <Field label="Gọi lại lúc" required>
          <Input
            type="datetime-local"
            value={f.callbackAt}
            onChange={(e) => setF({ ...f, callbackAt: e.target.value })}
          />
        </Field>
      )}
      {f.outcome === "refused" && (
        <p className="text-sm text-amber-700">
          Khách từ chối: hệ thống sẽ ngừng gọi bán hàng cho người này.
        </p>
      )}
      <Field label="Nội dung trao đổi">
        <Textarea
          value={f.note}
          onChange={(e) => setF({ ...f, note: e.target.value })}
        />
      </Field>
      {call.direction === "inbound" && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={f.resolvedFirstCall}
            onChange={(e) =>
              setF({ ...f, resolvedFirstCall: e.target.checked })
            }
          />
          Giải quyết xong ngay trong cuộc này
        </label>
      )}
      {tickets.length > 0 && (
        <Field label="Gắn vào phiếu yêu cầu">
          <NativeSelect
            value={f.ticketId}
            onChange={(v) => setF({ ...f, ticketId: v })}
            placeholder="Không gắn"
            options={tickets.map((t) => ({
              value: t.id,
              label: `${t.code} - ${t.subject}`,
            }))}
          />
        </Field>
      )}
    </FormDialog>
  );
}

const LINK: Record<string, string> = {
  customer: "/customers/list/detail/",
  lead: "/sales/leads/detail/",
};

/** Hồ sơ khớp số điện thoại: đơn gần nhất, phiếu đang mở, nợ quá hạn. */
export function LookupResult({
  lookup,
  onPick,
  pickedId,
}: {
  lookup: any;
  onPick?: (m: any) => void;
  pickedId?: string;
}) {
  if (!lookup) return null;
  if (!lookup.matches.length)
    return (
      <p className="text-sm text-muted-foreground">
        Số lạ, chưa có trong hệ thống.{" "}
        <Link
          className="text-primary underline"
          to={`/sales/leads/add?phone=${encodeURIComponent(lookup.phone)}`}
        >
          Tạo tiềm năng
        </Link>
      </p>
    );
  return (
    <div className="flex flex-col gap-2">
      {lookup.count > 1 && (
        <p className="text-sm text-amber-700">
          Số này có ở {lookup.count} hồ sơ, hãy hỏi khách rồi chọn đúng người.
        </p>
      )}
      {lookup.matches.map((m: any) => {
        const c = m.customer;
        const href = m.customerId
          ? LINK.customer + m.customerId
          : (LINK[m.subjectType] ?? LINK.customer) + m.subjectId;
        return (
          <div
            key={m.subjectType + m.subjectId}
            className={`rounded-md border p-3 text-sm ${pickedId === m.subjectId ? "border-primary bg-primary/5" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <Link className="font-semibold text-primary" to={href}>
                {m.name}
              </Link>
              {onPick && pickedId !== m.subjectId && (
                <button
                  type="button"
                  className="text-xs text-primary underline"
                  onClick={() => onPick(m)}
                >
                  Đúng người này
                </button>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {m.subjectType === "lead"
                ? "Tiềm năng"
                : m.subjectType === "contact"
                  ? "Người liên hệ"
                  : "Khách hàng"}
              {c?.ownerName ? ` · phụ trách: ${c.ownerName}` : ""}
            </div>
            {c && (
              <div className="mt-1 flex flex-col gap-0.5">
                <span>
                  Đơn gần nhất:{" "}
                  {c.lastOrder
                    ? `${c.lastOrder.code} (${money(c.lastOrder.grandTotal)})`
                    : "chưa có"}
                </span>
                {c.overdue > 0 && (
                  <b className="text-red-600">Nợ quá hạn: {money(c.overdue)}</b>
                )}
                {c.openTickets.map((t: any) => (
                  <Link
                    key={t.id}
                    className="text-primary"
                    to={`/support/tickets/detail/${t.id}`}
                  >
                    Phiếu đang mở: {t.code} - {t.subject}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Gọi ra; chưa nối tổng đài thì mở trình gọi điện của máy. */
export function useDial(onCall?: (c: any) => void) {
  return useAct(
    [[`${CALLS}/pagination`], [`${CALLS}/live`], [`${API}/call-lists`]],
    (r) => {
      const c = r?.data;
      if (c?.mode === "manual" && c.phone)
        window.location.href = `tel:${c.phone}`;
      if (c) onCall?.(c);
    },
  );
}
