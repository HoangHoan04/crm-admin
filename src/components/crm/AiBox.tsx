import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import dayjs from "dayjs";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { Field, FormDialog } from "./FormBits";
import { API } from "./Pickers";

const AI_WAIT = 170_000;

/** Phần AI nào đang dùng được: đã nối Core và quản trị đã bật. */
export function useAiStatus() {
  const { data } = useGet<{
    data: { core: boolean; sales: boolean; card: boolean; calls: boolean };
  }>(`${API}/ai/status`);
  return data?.data;
}

/** Tóm tắt khách và gợi ý việc nên làm tiếp (K-12). */
export function CustomerBriefCard({ customerId }: { customerId: string }) {
  const on = useAiStatus()?.sales;
  const [brief, setBrief] = useState<any>(null);
  const [added, setAdded] = useState(false);
  const ask = useAct(
    [],
    (r) => {
      setBrief(r.data);
      setAdded(false);
    },
    true,
  );
  const add = useAct([[`${API}/activities/pagination`]], () => setAdded(true));
  if (!on) return null;
  const n = brief?.nextStep;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Trợ lý AI</CardTitle>
        <Button
          size="sm"
          variant="outline"
          disabled={ask.isLoading}
          onClick={() =>
            void ask
              .mutate({
                method: "post",
                url: `${API}/ai/customer-brief/${customerId}`,
                timeout: AI_WAIT,
              })
              .catch(() => undefined)
          }
        >
          {ask.isLoading ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Sparkles className="size-3.5" />
          )}
          {brief ? "Tóm tắt lại" : "Tóm tắt khách này"}
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {!brief && (
          <p className="text-muted-foreground">
            AI đọc đơn hàng, công nợ, khiếu nại và hoạt động gần đây rồi viết
            vài câu tóm tắt. Tên, số điện thoại và email của khách không được
            gửi đi.
          </p>
        )}
        {brief && (
          <>
            <p className="whitespace-pre-line">{brief.summary}</p>
            {brief.highlights.length > 0 && (
              <ul className="list-disc pl-5">
                {brief.highlights.map((x: string) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
            {brief.risks.length > 0 && (
              <div className="rounded-md border border-amber-300 p-3">
                <b>Cần lưu ý</b>
                <ul className="list-disc pl-5">
                  {brief.risks.map((x: string) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {n && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                <div>
                  <b>Nên làm tiếp: {n.subject}</b>
                  <div className="text-muted-foreground">
                    {n.reason}{" "}
                    {n.dueInDays
                      ? `Trong ${n.dueInDays} ngày tới.`
                      : "Làm hôm nay."}
                  </div>
                </div>
                <Button
                  size="sm"
                  disabled={added || add.isLoading}
                  onClick={() =>
                    void add
                      .mutate({
                        method: "post",
                        url: `${API}/activities`,
                        body: {
                          activityType: n.activityType,
                          subject: n.subject,
                          description: n.reason || undefined,
                          customerId,
                          dueAt: dayjs()
                            .add(n.dueInDays, "day")
                            .hour(17)
                            .minute(0)
                            .second(0)
                            .toISOString(),
                        },
                      })
                      .catch(() => undefined)
                  }
                >
                  {added ? "Đã giao việc cho bạn" : "Tạo việc này"}
                </Button>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              AI viết từ dữ liệu trong CRM và có thể sai, hãy xem lại trước khi
              dùng.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export interface DraftLine {
  product: { id: string; code: string; name: string };
  qty: number;
  source: string;
}

/** Đọc tin nhắn của khách thành dòng hàng; người dùng xem rồi mới đưa vào báo giá (K-12). */
export function DraftFromMessage({
  customerId,
  initial = "",
  onLines,
}: {
  customerId?: string;
  initial?: string;
  onLines: (lines: DraftLine[], note: string) => void;
}) {
  const on = useAiStatus()?.sales;
  const [open, setOpen] = useState(!!initial);
  const [message, setMessage] = useState(initial);
  const [draft, setDraft] = useState<any>(null);
  const ask = useAct([], (r) => setDraft(r.data), true);
  if (!on) return null;
  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <Sparkles className="size-3.5" /> Soạn từ tin nhắn
      </Button>
      <FormDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setDraft(null);
        }}
        title="Soạn báo giá từ tin nhắn"
        description="Dán tin nhắn hoặc email của khách. AI chọn mặt hàng và số lượng, giá vẫn lấy theo bảng giá."
      >
        <Field label="Nội dung khách nhắn" required>
          <Textarea
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </Field>
        <Button
          variant={draft ? "outline" : "default"}
          disabled={!message.trim() || ask.isLoading}
          onClick={() =>
            void ask
              .mutate({
                method: "post",
                url: `${API}/ai/draft-quote`,
                body: { message, customerId },
                timeout: AI_WAIT,
              })
              .catch(() => undefined)
          }
        >
          {ask.isLoading && <Loader2 className="size-4 animate-spin" />}
          {draft ? "Đọc lại" : "Đọc tin nhắn"}
        </Button>
        {draft && (
          <div className="flex flex-col gap-2 text-sm">
            {draft.lines.map((l: DraftLine) => (
              <div key={l.product.id} className="rounded-md border p-2">
                <b>
                  {l.qty} × {l.product.name}
                </b>{" "}
                ({l.product.code})
                {l.source && (
                  <div className="text-muted-foreground">
                    Khách viết: {l.source}
                  </div>
                )}
              </div>
            ))}
            {draft.unmatched.length > 0 && (
              <div className="rounded-md border border-amber-300 p-2">
                <b>Chưa rõ mặt hàng, bạn tự chọn:</b>
                <ul className="list-disc pl-5">
                  {draft.unmatched.map((x: string) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            )}
            {draft.note && <p>Yêu cầu khác: {draft.note}</p>}
            {draft.lines.length > 0 && (
              <Button
                onClick={() => {
                  onLines(
                    draft.lines,
                    [
                      draft.note,
                      draft.unmatched.length
                        ? `Khách còn hỏi: ${draft.unmatched.join("; ")}`
                        : "",
                    ]
                      .filter(Boolean)
                      .join("\n"),
                  );
                  setOpen(false);
                  setDraft(null);
                }}
              >
                Đưa {draft.lines.length} dòng vào báo giá
              </Button>
            )}
          </div>
        )}
      </FormDialog>
    </>
  );
}
