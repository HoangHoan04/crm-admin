import { ROUTES } from "@/common/constants";
import { TICKET_PRIORITY, TICKET_STATUS } from "@/common/enums";
import { API, CrmTag, dmyhm, SlaBadge } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { usePaged } from "@/hooks/_api";
import { ticketHooks } from "@/hooks/support";
import { CHANNEL_TYPE } from "@/pages/main/inbox/constants";
import { Headset } from "lucide-react";
import { useNavigate } from "react-router-dom";

const R = ROUTES.MAIN.SUPPORT.children.TICKET;

export function CustomerTicketsTab({ customerId }: { customerId: string }) {
  const navigate = useNavigate();
  const { data, total } = ticketHooks.usePagination({
    skip: 0,
    take: 50,
    where: { customerId },
  });
  const chats = usePaged<any>(`${API}/inbox/pagination`, {
    skip: 0,
    take: 20,
    where: { customerId },
  });
  const openComplaints = data.filter(
    (t) =>
      t.ticketType === "complaint" &&
      ["new", "in_progress", "waiting_customer"].includes(t.status),
  ).length;
  return (
    <div className="flex flex-col gap-3 p-6">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {total} phiếu
          {openComplaints
            ? ` · ${openComplaints} khiếu nại đang mở — tạm ngừng gửi tin bán hàng (QT-49)`
            : ""}
        </span>
        <Button
          size="sm"
          onClick={() =>
            navigate(`${R.children.ADD.path}?customerId=${customerId}`)
          }
        >
          <Headset className="size-3.5" /> Tiếp nhận yêu cầu
        </Button>
      </div>
      {data.map((t) => (
        <button
          key={t.id}
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-left text-sm hover:border-primary"
          onClick={() => navigate(R.children.DETAIL.path.replace(":id", t.id))}
        >
          <span>
            <b>{t.code}</b> · {t.subject}{" "}
            <span className="text-xs text-muted-foreground">
              · {dmyhm(t.createdDate)}
            </span>
          </span>
          <span className="flex items-center gap-2">
            <CrmTag items={TICKET_PRIORITY} code={t.priority} />
            <CrmTag items={TICKET_STATUS} code={t.status} />
            <SlaBadge info={t.sla?.resolution} />
          </span>
        </button>
      ))}
      {!data.length && (
        <p className="text-sm text-muted-foreground">Chưa có phiếu nào.</p>
      )}
      {chats.total > 0 && (
        <>
          <h3 className="mt-3 text-sm font-semibold">
            Hội thoại trong hộp thư chung
          </h3>
          {chats.data.map((c) => (
            <button
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-md border p-3 text-left text-sm hover:border-primary"
              onClick={() => navigate(`/support/inbox?id=${c.id}`)}
            >
              <span className="min-w-0 truncate">
                <b>{CHANNEL_TYPE[c.channel?.channelType]}</b> {c.displayName}:{" "}
                {c.lastMessageText}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {dmyhm(c.lastMessageAt)}
              </span>
            </button>
          ))}
        </>
      )}
    </div>
  );
}
