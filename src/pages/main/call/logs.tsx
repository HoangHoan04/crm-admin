import {
  CALL_DIRECTION,
  CALL_OUTCOME,
  CALL_STATUS,
  opts,
} from "@/common/enums";
import {
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  monthStart,
  NativeSelect,
  PagedTable,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import dayjs from "dayjs";
import { ClipboardCheck, Gauge, History, Play } from "lucide-react";
import { useState } from "react";
import { CALLS, OutcomeDialog } from "./_shared";
import { CallScoreDialog } from "./quality";

const talk = (r: any) => {
  if (!r.answeredAt || !r.endedAt) return "—";
  const s = dayjs(r.endedAt).diff(r.answeredAt, "second");
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function RecordingLog({ id, onClose }: { id: string; onClose: () => void }) {
  const { data } = useGet<any>(`${CALLS}/${id}/recording-log`);
  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title="Ai đã nghe">
      {(data?.data ?? []).map((l: any) => (
        <div key={l.id} className="border-b pb-2 text-sm">
          <b>{l.listenerName}</b> · {dmyhm(l.createdDate)}
          <div className="text-muted-foreground">{l.reason}</div>
        </div>
      ))}
      {!data?.data?.length && <p className="text-sm">Chưa ai nghe.</p>}
    </FormDialog>
  );
}

export default function CallLogPage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [w, setW] = useState({
    from: monthStart(),
    to: today(),
    direction: "",
    status: "",
    outcome: "",
    phone: "",
  });
  const set = (p: Partial<typeof w>) => {
    setW({ ...w, ...p });
    setPage({ ...page, skip: 0 });
  };
  const q = usePaged<any>(`${CALLS}/pagination`, {
    ...page,
    where: Object.fromEntries(Object.entries(w).filter(([, v]) => v)),
  });
  const [out, setOut] = useState<any>(null);
  const [listen, setListen] = useState<any>(null);
  const [score, setScore] = useState<any>(null);
  const [reason, setReason] = useState("");
  const [url, setUrl] = useState("");
  const [logId, setLogId] = useState<string | null>(null);
  const act = useAct([], (r) => setUrl(r?.data?.url ?? ""));
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    {
      field: "startedAt",
      header: "Lúc",
      width: 140,
      body: (r) => dmyhm(r.startedAt),
    },
    {
      field: "direction",
      header: "Chiều",
      width: 100,
      body: (r) => <CrmTag items={CALL_DIRECTION} code={r.direction} />,
    },
    { field: "phone", header: "Số", width: 130 },
    {
      field: "subjectName",
      header: "Người gọi",
      width: 200,
      body: (r) =>
        r.subjectName ||
        (r.matchCount > 1 ? `${r.matchCount} hồ sơ trùng số` : "Số lạ"),
    },
    {
      field: "agent",
      header: "Nhân viên",
      width: 160,
      body: (r) => r.agent?.fullName ?? "—",
    },
    { field: "talk", header: "Nói chuyện", width: 100, body: talk },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={CALL_STATUS} code={r.status} />,
    },
    {
      field: "outcome",
      header: "Kết quả",
      width: 120,
      body: (r) => <CrmTag items={CALL_OUTCOME} code={r.outcome} />,
    },
    { field: "note", header: "Nội dung", width: 220 },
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
        emptyText="Không có cuộc gọi"
        actions={[
          {
            key: "o",
            icon: <ClipboardCheck className="size-3.5" />,
            tooltip: "Ghi kết quả",
            severity: "success",
            visible: (r) => !r.outcome && r.status !== "missed",
            onClick: setOut,
          },
          {
            key: "p",
            icon: <Play className="size-3.5" />,
            tooltip: "Nghe ghi âm",
            severity: "info",
            visible: (r) => r.hasRecording,
            onClick: (r) => {
              setReason("");
              setUrl("");
              setListen(r);
            },
          },
          {
            key: "s",
            icon: <Gauge className="size-3.5" />,
            tooltip: "Điểm chất lượng",
            severity: "secondary",
            visible: (r) => !!r.answeredAt && !!r.endedAt,
            onClick: setScore,
          },
          {
            key: "l",
            icon: <History className="size-3.5" />,
            tooltip: "Ai đã nghe",
            severity: "secondary",
            visible: (r) => r.hasRecording,
            onClick: (r) => setLogId(r.id),
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Input
              type="date"
              aria-label="Từ ngày"
              className="h-8 w-36"
              value={w.from}
              onChange={(e) => set({ from: e.target.value })}
            />
            <Input
              type="date"
              aria-label="Đến ngày"
              className="h-8 w-36"
              value={w.to}
              onChange={(e) => set({ to: e.target.value })}
            />
            <NativeSelect
              value={w.direction}
              onChange={(v) => set({ direction: v })}
              options={opts(CALL_DIRECTION)}
              placeholder="Mọi chiều"
            />
            <NativeSelect
              value={w.status}
              onChange={(v) => set({ status: v })}
              options={opts(CALL_STATUS)}
              placeholder="Mọi trạng thái"
            />
            <NativeSelect
              value={w.outcome}
              onChange={(v) => set({ outcome: v })}
              options={opts(CALL_OUTCOME)}
              placeholder="Mọi kết quả"
            />
            <Input
              className="h-8 w-40"
              placeholder="Số điện thoại"
              value={w.phone}
              onChange={(e) => set({ phone: e.target.value })}
            />
          </div>
        }
      />
      {out && <OutcomeDialog call={out} onClose={() => setOut(null)} />}
      {score && <CallScoreDialog call={score} onClose={() => setScore(null)} />}
      {logId && <RecordingLog id={logId} onClose={() => setLogId(null)} />}
      <FormDialog
        open={!!listen}
        onOpenChange={(o) => !o && setListen(null)}
        title={`Nghe ghi âm ${listen?.code ?? ""}`}
        description="Chỉ quản lý được nghe. Tên bạn, thời điểm và lý do được lưu lại."
      >
        {url ? (
          <audio controls src={url} className="w-full" />
        ) : (
          <>
            <Field label="Lý do nghe" required>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </Field>
            <Button
              disabled={!reason.trim()}
              onClick={() =>
                act.mutate({
                  method: "post",
                  url: `${CALLS}/${listen.id}/recording`,
                  body: { reason },
                })
              }
            >
              Mở ghi âm
            </Button>
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
