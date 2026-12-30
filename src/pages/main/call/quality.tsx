import type { EnumItem } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  monthStart,
  today,
  useAiStatus,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import { Loader2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/call-scores`;
const SENTIMENT: Record<string, EnumItem> = {
  positive: { code: "positive", name: "Khách hài lòng", severity: "success" },
  neutral: { code: "neutral", name: "Bình thường", severity: "secondary" },
  negative: { code: "negative", name: "Khách không vui", severity: "danger" },
};
const tone = (n: number) =>
  n >= 80 ? "text-green-700" : n >= 60 ? "" : "text-red-600";

/** Điểm, nhận xét và chấm lại một cuộc gọi (K-13). */
export function CallScoreDialog({
  call,
  onClose,
}: {
  call: any;
  onClose: () => void;
}) {
  const url = `${EP}/${call.id}`;
  const on = useAiStatus()?.calls;
  const { data, isLoading } = useGet<any>(url);
  const [text, setText] = useState("");
  const act = useAct([[url], [EP]]);
  const s = data?.data;
  const run = (transcript?: string) =>
    void act
      .mutate({
        method: "post",
        url,
        body: transcript ? { transcript } : {},
        timeout: 400_000,
      })
      .catch(() => undefined);
  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Điểm cuộc gọi ${call.code}`}
      description="AI chấm từ lời chép tự động và có thể sai. Dùng để góp ý, không nên là căn cứ duy nhất để thưởng phạt."
    >
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {s?.status === "error" && (
        <p className="text-sm text-red-600">Lần chấm gần nhất lỗi: {s.error}</p>
      )}
      {s?.status === "done" && (
        <div className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-3">
            <span className={`text-2xl font-semibold ${tone(s.score)}`}>
              {s.score}/100
            </span>
            <CrmTag items={SENTIMENT} code={s.sentiment} />
            <span className="text-muted-foreground">
              {dmyhm(s.updatedDate)}
            </span>
          </div>
          <p>{s.summary ?? "Nội dung đã xóa theo yêu cầu của khách."}</p>
          {(s.criteria ?? []).map((x: any) => (
            <div key={x.name} className="border-t pt-2">
              <div className="flex justify-between gap-3">
                <span>{x.name}</span>
                <b>{x.score === null ? "Không áp dụng" : `${x.score}/10`}</b>
              </div>
              {x.comment && (
                <div className="text-muted-foreground">{x.comment}</div>
              )}
            </div>
          ))}
          {s.advice?.length > 0 && (
            <div className="rounded-md border p-3">
              <b>Góp ý</b>
              <ul className="list-disc pl-5">
                {s.advice.map((x: string) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          {s.transcript && (
            <details>
              <summary className="cursor-pointer">Lời thoại</summary>
              <p className="mt-2 max-h-60 overflow-y-auto whitespace-pre-line rounded-md bg-muted p-3">
                {s.transcript}
              </p>
            </details>
          )}
        </div>
      )}
      {!isLoading && !s && (
        <p className="text-sm text-muted-foreground">
          Cuộc này chưa được chấm.
        </p>
      )}
      {on ? (
        <div className="flex flex-col gap-2 border-t pt-3">
          {call.hasRecording && (
            <Button disabled={act.isLoading} onClick={() => run()}>
              {act.isLoading && <Loader2 className="size-4 animate-spin" />}
              {s?.status === "done"
                ? "Chấm lại từ ghi âm"
                : "Chấm điểm từ ghi âm"}
            </Button>
          )}
          <Field
            label="Hoặc dán lời thoại"
            hint="Chỉ quản lý được chấm. Số điện thoại và email được che trước khi gửi."
          >
            <Textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </Field>
          <Button
            variant="outline"
            disabled={text.trim().length < 40 || act.isLoading}
            onClick={() => run(text.trim())}
          >
            Chấm từ lời thoại này
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Tính năng chấm điểm đang tắt ở Cài đặt trợ lý AI.
        </p>
      )}
    </FormDialog>
  );
}

/** Điểm trung bình theo nhân viên. */
export default function CallQualityPage() {
  const [r, setR] = useState({ from: monthStart(), to: today() });
  const { data, isLoading } = useGet<any>(
    `${EP}/report?from=${r.from}&to=${r.to}`,
  );
  const columns: TableColumn<any>[] = [
    { field: "name", header: "Nhân viên", width: 220 },
    { field: "calls", header: "Cuộc đã chấm", width: 130 },
    {
      field: "score",
      header: "Điểm trung bình",
      width: 150,
      body: (x) => <b className={tone(x.score)}>{x.score}</b>,
    },
    { field: "negative", header: "Khách không vui", width: 140 },
    {
      field: "weakest",
      header: "Tiêu chí thấp nhất",
      width: 320,
      body: (x) =>
        x.weakest ? `${x.weakest.name} (${x.weakest.score}/10)` : "—",
    },
  ];
  return (
    <BaseView>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <Input
          type="date"
          aria-label="Từ ngày"
          className="h-8 w-40"
          value={r.from}
          onChange={(e) => setR({ ...r, from: e.target.value })}
        />
        <span>đến</span>
        <Input
          type="date"
          aria-label="Đến ngày"
          className="h-8 w-40"
          value={r.to}
          onChange={(e) => setR({ ...r, to: e.target.value })}
        />
        <span className="text-muted-foreground">
          Xem từng cuộc ở Nhật ký cuộc gọi.
        </span>
      </div>
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        emptyText="Chưa có cuộc gọi nào được chấm trong khoảng này"
      />
    </BaseView>
  );
}
