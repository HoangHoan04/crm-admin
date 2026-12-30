import { API, dmyhm } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAct } from "@/hooks/_api";
import { quotationHooks } from "@/hooks/sales";
import rootApiService from "@/services/api.service";
import { useQuery } from "@tanstack/react-query";
import { Copy, ExternalLink, Link2 } from "lucide-react";
import { useState } from "react";

/** K-06: đường dẫn báo giá cho khách, lượt xem và trao đổi. */
export function ShareCard({ id, status }: { id: string; status: string }) {
  const url = `${API}/quotations/${id}/link`;
  const { data } = useQuery<any>({
    queryKey: [url],
    queryFn: () => rootApiService.get(url),
    refetchInterval: 20_000,
  });
  const act = useAct([[url], ...quotationHooks.keys]);
  const reply = useAct([[url]], undefined, true);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const link = data?.data?.link;
  const comments: any[] = data?.data?.comments ?? [];
  const canShare = ["approved", "sent", "expired", "rejected", "accepted"];
  if (!link && !comments.length && !canShare.includes(status)) return null;
  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-base">Gửi khách xem trực tuyến</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        {link ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded bg-muted px-2 py-1 text-xs">
                {link.url}
              </code>
              <Button
                size="sm"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(link.url)
                    .then(() => setCopied(true))
                }
              >
                <Copy className="size-3.5" />{" "}
                {copied ? "Đã chép" : "Chép đường dẫn"}
              </Button>
              <Button size="sm" variant="outline" asChild>
                <a
                  href={`${link.url}#xem-thu`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-3.5" /> Xem thử
                </a>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  void act
                    .mutate({ method: "delete", url })
                    .catch(() => undefined)
                }
              >
                Thu hồi
              </Button>
            </div>
            <p>
              {link.viewCount
                ? `Khách đã mở ${link.viewCount} lần, lần gần nhất lúc ${dmyhm(link.lastViewedAt)}.`
                : "Khách chưa mở."}
              {link.decidedAt &&
                ` ${link.decidedName} đã ${link.decision === "accepted" ? "chấp nhận" : "từ chối"} lúc ${dmyhm(link.decidedAt)}.`}
            </p>
          </>
        ) : canShare.includes(status) ? (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              disabled={act.isLoading}
              onClick={() =>
                void act.mutate({ method: "post", url }).catch(() => undefined)
              }
            >
              <Link2 className="size-3.5" /> Lấy đường dẫn cho khách
            </Button>
            <span className="text-muted-foreground">
              Khách mở được ngay, không cần tài khoản.
              {status === "approved" &&
                " Báo giá sẽ chuyển sang trạng thái đã gửi."}
            </span>
          </div>
        ) : null}
        {comments.map((c) => (
          <div key={c.id} className="border-t pt-2">
            <span className="font-medium">{c.authorName}</span>{" "}
            <span className="text-xs text-muted-foreground">
              {c.side === "customer" ? "khách" : "người bán"},{" "}
              {dmyhm(c.createdDate)}
            </span>
            <p className="whitespace-pre-wrap break-words">{c.text}</p>
          </div>
        ))}
        {(link || comments.length > 0) && (
          <div className="flex flex-col gap-2 border-t pt-3">
            <Textarea
              rows={2}
              maxLength={2000}
              aria-label="Trả lời khách"
              placeholder="Trả lời khách ngay trên trang báo giá"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <Button
              size="sm"
              className="self-end"
              disabled={!text.trim() || reply.isLoading}
              onClick={() =>
                void reply
                  .mutate({
                    method: "post",
                    url: `${API}/quotations/${id}/comments`,
                    body: { text },
                  })
                  .then(() => setText(""))
                  .catch(() => undefined)
              }
            >
              Trả lời
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
