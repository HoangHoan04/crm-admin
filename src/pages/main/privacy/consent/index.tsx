import {
  CONSENT_SOURCE,
  CONSENT_STATUS,
  MSG_CHANNEL,
  opts,
  PURPOSE,
  SUBJECT_TYPE,
} from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  FormDialog,
  NativeSelect,
  PagedTable,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { History, ShieldCheck, ShieldOff } from "lucide-react";
import { useState } from "react";
import { ConsentDialog } from "./ConsentDialogs";

const EP = API_ENDPOINTS.CONSENT;

export default function ConsentPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [where, setWhere] = useState<Record<string, string>>({
    purpose: "marketing",
  });
  const { data, total, isLoading } = usePaged<any>(EP.PAGINATION, {
    ...page,
    where,
  });
  const { data: sumRes } = useGet<{
    data: { channel: string; purpose: string; status: string; n: number }[];
  }>(EP.SUMMARY);
  const sum = sumRes?.data;
  const [dlg, setDlg] = useState<"grant" | "revoke" | null>(null);
  const [hist, setHist] = useState<any>(null);
  const { data: evRes } = useGet<{ data: any[] }>(
    hist ? EP.HISTORY(hist.id) : null,
  );
  const events = evRes?.data;
  const count = (ch: string, st: string) =>
    sum?.find(
      (s) => s.channel === ch && s.purpose === "marketing" && s.status === st,
    )?.n ?? 0;

  const columns: TableColumn<any>[] = [
    { field: "subjectName", header: "Người", width: 240 },
    {
      field: "subjectType",
      header: "Loại",
      width: 120,
      body: (r) => <CrmTag items={SUBJECT_TYPE} code={r.subjectType} />,
    },
    {
      field: "channel",
      header: "Kênh",
      width: 130,
      body: (r) => <CrmTag items={MSG_CHANNEL} code={r.channel} />,
    },
    {
      field: "purpose",
      header: "Mục đích",
      width: 150,
      body: (r) => <CrmTag items={PURPOSE} code={r.purpose} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={CONSENT_STATUS} code={r.status} />,
    },
    {
      field: "source",
      header: "Nguồn",
      width: 140,
      body: (r) => CONSENT_SOURCE[r.source]?.name ?? r.source,
    },
    {
      field: "grantedAt",
      header: "Đồng ý lúc",
      width: 150,
      body: (r) => dmyhm(r.grantedAt),
    },
    {
      field: "revokedAt",
      header: "Rút lúc",
      width: 150,
      body: (r) => dmyhm(r.revokedAt),
    },
  ];

  return (
    <BaseView>
      <StatTiles
        items={["sms", "call", "email", "zalo"].map((ch) => ({
          label: `${MSG_CHANNEL[ch].name}: đồng ý / đã rút`,
          value: `${count(ch, "granted")} / ${count(ch, "revoked")}`,
          active: where.channel === ch,
          onClick: () => {
            setWhere((w) => ({ ...w, channel: w.channel === ch ? "" : ch }));
            setPage((p) => ({ ...p, skip: 0 }));
          },
        }))}
      />
      <PagedTable
        data={data}
        total={total}
        loading={isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        actions={[
          {
            key: "h",
            icon: <History className="size-3.5" />,
            tooltip: "Lịch sử",
            severity: "info",
            onClick: (r) => setHist(r),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setDlg("grant")}>
              <ShieldCheck className="size-3.5" /> Ghi nhận đồng ý
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setDlg("revoke")}
            >
              <ShieldOff className="size-3.5" /> Rút đồng ý
            </Button>
            <NativeSelect
              value={where.status}
              onChange={(v) => setWhere({ ...where, status: v })}
              options={opts(CONSENT_STATUS)}
              placeholder="Mọi trạng thái"
            />
            <NativeSelect
              value={where.purpose}
              onChange={(v) => setWhere({ ...where, purpose: v })}
              options={opts(PURPOSE)}
              placeholder="Mọi mục đích"
            />
          </div>
        }
      />
      <ConsentDialog
        mode="grant"
        open={dlg === "grant"}
        onOpenChange={(o) => !o && setDlg(null)}
      />
      <ConsentDialog
        mode="revoke"
        open={dlg === "revoke"}
        onOpenChange={(o) => !o && setDlg(null)}
      />
      <FormDialog
        open={!!hist}
        onOpenChange={(o) => !o && setHist(null)}
        title={`Lịch sử đồng ý: ${hist?.subjectName ?? ""}`}
      >
        {(events ?? []).map((e) => (
          <div key={e.id} className="rounded-md border p-3 text-sm">
            <div className="flex justify-between">
              <b
                className={
                  e.action === "grant" ? "text-emerald-600" : "text-red-600"
                }
              >
                {e.action === "grant" ? "Đồng ý" : "Rút đồng ý"}
              </b>
              <span className="text-muted-foreground">
                {dmyhm(e.occurredAt)}
              </span>
            </div>
            <div className="text-muted-foreground">
              Nguồn: {CONSENT_SOURCE[e.source]?.name ?? e.source} · Người ghi:{" "}
              {e.actorName ?? "—"}
            </div>
            {e.consentText && (
              <div className="mt-1 italic">“{e.consentText}”</div>
            )}
            {e.evidence && <div className="mt-1">Bằng chứng: {e.evidence}</div>}
          </div>
        ))}
      </FormDialog>
    </BaseView>
  );
}
