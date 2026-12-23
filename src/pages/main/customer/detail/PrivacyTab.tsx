import { ROUTES } from "@/common/constants";
import {
  BLOCK_REASON,
  CONSENT_SOURCE,
  MESSAGE_STATUS,
  MSG_CHANNEL,
} from "@/common/enums";
import { CrmTag, dmyhm } from "@/components/crm";
import { Button } from "@/components/ui/button";
import { useGet, usePaged } from "@/hooks/_api";
import { ConsentDialog } from "@/pages/main/privacy/consent/ConsentDialogs";
import { NewDataRequestDialog } from "@/pages/main/privacy/data-request";
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import { FileLock2, ShieldCheck, ShieldOff } from "lucide-react";
import { useState } from "react";

/** Đồng ý theo kênh, tin đã gửi và yêu cầu dữ liệu của một khách hàng. */
export function CustomerPrivacyTab({
  customer,
}: {
  customer: { id: string; name: string };
}) {
  const router = useRouter();
  const { data: consents } = useGet<{ data: any[] }>(
    API_ENDPOINTS.CONSENT.SUBJECT("customer", customer.id),
  );
  const msgs = usePaged<any>(API_ENDPOINTS.MESSAGE.PAGINATION, {
    skip: 0,
    take: 20,
    where: { subjectType: "customer", subjectId: customer.id },
  });
  const [dlg, setDlg] = useState<"grant" | "revoke" | "dsr" | null>(null);
  const subject = {
    type: "customer" as const,
    id: customer.id,
    name: customer.name,
  };
  const marketing = (consents?.data ?? []).filter(
    (c) => c.purpose === "marketing",
  );
  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setDlg("grant")}>
          <ShieldCheck className="size-3.5" /> Ghi nhận đồng ý
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDlg("revoke")}>
          <ShieldOff className="size-3.5" /> Rút đồng ý
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDlg("dsr")}>
          <FileLock2 className="size-3.5" /> Tiếp nhận yêu cầu dữ liệu
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {["sms", "call", "email", "zalo"].map((ch) => {
          const c = marketing.find((x) => x.channel === ch);
          return (
            <div key={ch} className="rounded-lg border p-3 text-sm">
              <div className="text-xs text-muted-foreground">
                Quảng cáo qua {MSG_CHANNEL[ch].name}
              </div>
              <div
                className={`font-semibold ${c?.status === "granted" ? "text-emerald-600" : c?.status === "revoked" ? "text-red-600" : "text-muted-foreground"}`}
              >
                {c?.status === "granted"
                  ? "Đã đồng ý"
                  : c?.status === "revoked"
                    ? "Đã rút"
                    : "Chưa đồng ý"}
              </div>
              {c && (
                <div className="text-xs text-muted-foreground">
                  {dmyhm(c.status === "granted" ? c.grantedAt : c.revokedAt)} ·{" "}
                  {CONSENT_SOURCE[c.source]?.name ?? c.source}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div>
        <div className="mb-2 text-sm font-semibold">
          Tin đã gửi ({msgs.total})
        </div>
        <div className="flex flex-col gap-1">
          {msgs.data.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center gap-2 rounded-md border px-3 py-2 text-sm"
            >
              <span className="text-muted-foreground">{dmyhm(m.sentAt)}</span>
              <CrmTag items={MSG_CHANNEL} code={m.channel} />
              <CrmTag items={MESSAGE_STATUS} code={m.status} />
              {m.blockReason && (
                <CrmTag items={BLOCK_REASON} code={m.blockReason} />
              )}
              <span className="flex-1 truncate">{m.body}</span>
            </div>
          ))}
          {!msgs.data.length && (
            <span className="text-sm text-muted-foreground">
              Chưa gửi tin nào.
            </span>
          )}
        </div>
      </div>
      <ConsentDialog
        mode="grant"
        open={dlg === "grant"}
        onOpenChange={(o) => !o && setDlg(null)}
        subject={subject}
      />
      <ConsentDialog
        mode="revoke"
        open={dlg === "revoke"}
        onOpenChange={(o) => !o && setDlg(null)}
        subject={subject}
      />
      <NewDataRequestDialog
        open={dlg === "dsr"}
        onOpenChange={(o) => !o && setDlg(null)}
        subject={subject}
        onCreated={(id) =>
          router.push(
            ROUTES.MAIN.PRIVACY.children.DATA_REQUEST.children.DETAIL.path.replace(
              ":id",
              id,
            ),
          )
        }
      />
    </div>
  );
}
