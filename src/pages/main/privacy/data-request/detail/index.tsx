import { DSR_STATUS, DSR_TYPE, SUBJECT_TYPE } from "@/common/enums";
import { CrmTag, dmyhm, Field, FormDialog, InfoItem } from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import {
  CalendarPlus,
  CheckCircle2,
  Download,
  MessageSquareReply,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { DueText } from "..";

const EP = API_ENDPOINTS.DATA_REQUEST;
const EFFECT: Record<string, string> = {
  withdraw:
    "Rút mọi đồng ý quảng cáo của người này (đã dừng gửi ngay từ lúc tiếp nhận).",
  object: "Rút mọi đồng ý quảng cáo của người này.",
  restrict:
    "Rút mọi đồng ý quảng cáo; ghi rõ phần dữ liệu bị hạn chế trong kết quả.",
  access: "Tải bản sao dữ liệu để gửi cho người yêu cầu.",
  copy: "Tải bản sao dữ liệu để gửi cho người yêu cầu.",
  correct: "Sửa dữ liệu ở hồ sơ khách hàng/tiềm năng rồi ghi lại đã sửa gì.",
  delete:
    "Ẩn danh tên, số điện thoại, email, địa chỉ; giữ chứng từ bán hàng. Không hoàn tác được.",
};

export default function DataRequestDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<any>(EP.DETAIL(id));
  const r = res?.data;
  const act = useAct([[EP.DETAIL(id)], [EP.PAGINATION], [EP.SUMMARY]]);
  const [dlg, setDlg] = useState<
    null | "acknowledge" | "extend" | "complete" | "reject"
  >(null);
  const [note, setNote] = useState("");
  const [days, setDays] = useState("10");
  if (isLoading || !r) return <BaseView isLoading />;
  const open = ["new", "acknowledged"].includes(r.status);
  const openDlg = (k: typeof dlg) => {
    setNote("");
    setDlg(k);
  };
  const download = async () => {
    const d: any = await rootApiService.get(EP.ACTION(id, "export"));
    const blob = new Blob([JSON.stringify(d.data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${r.code}-ban-sao-du-lieu.json`;
    a.click();
  };

  return (
    <BaseView>
      <div className="grid gap-4 pb-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
              {r.code} <CrmTag items={DSR_TYPE} code={r.requestType} />{" "}
              <CrmTag items={DSR_STATUS} code={r.status} />
            </CardTitle>
            <div className="flex flex-wrap gap-2 pt-2">
              {r.status === "new" && (
                <Button size="sm" onClick={() => openDlg("acknowledge")}>
                  <MessageSquareReply className="size-3.5" /> Đã phản hồi khách
                </Button>
              )}
              {open && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => openDlg("complete")}
                >
                  <CheckCircle2 className="size-3.5" /> Hoàn thành
                </Button>
              )}
              {open && !r.extendedDueAt && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openDlg("extend")}
                >
                  <CalendarPlus className="size-3.5" /> Gia hạn
                </Button>
              )}
              {open && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openDlg("reject")}
                >
                  <XCircle className="size-3.5" /> Từ chối
                </Button>
              )}
              {["access", "copy", "delete"].includes(r.requestType) &&
                r.status !== "completed" && (
                  <Button size="sm" variant="outline" onClick={download}>
                    <Download className="size-3.5" /> Tải bản sao dữ liệu
                  </Button>
                )}
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <InfoItem label="Người yêu cầu" value={r.subjectName} />
            <InfoItem label="Loại" value={SUBJECT_TYPE[r.subjectType]?.name} />
            <InfoItem label="Nhận qua" value={r.channel} />
            <InfoItem label="Nhận lúc" value={dmyhm(r.receivedAt)} />
            <InfoItem
              label="Hạn phản hồi (2 ngày làm việc)"
              value={
                <span
                  className={r.ackOverdue ? "font-semibold text-red-600" : ""}
                >
                  {dmyhm(r.ackDueAt)}
                </span>
              }
            />
            <InfoItem label="Phản hồi lúc" value={dmyhm(r.acknowledgedAt)} />
            <InfoItem label="Hạn hoàn thành" value={dmyhm(r.dueAt)} />
            <InfoItem
              label="Gia hạn đến"
              value={
                r.extendedDueAt
                  ? `${dmyhm(r.extendedDueAt)} (${r.extensionReason})`
                  : "—"
              }
            />
            <InfoItem label="Còn lại" value={<DueText r={r} />} />
            {r.detail && (
              <div className="col-span-full rounded-md bg-muted p-3 text-sm">
                {r.detail}
              </div>
            )}
            {r.resultNote && (
              <div className="col-span-full rounded-md border p-3 text-sm whitespace-pre-wrap">
                <b>Kết quả:</b> {r.resultNote}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lịch sử thao tác</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionLog entityType="DataSubjectRequestEntity" entityId={id} />
          </CardContent>
        </Card>
      </div>
      <FormDialog
        open={!!dlg}
        onOpenChange={(o) => !o && setDlg(null)}
        title={
          {
            acknowledge: "Ghi nhận đã phản hồi",
            extend: "Gia hạn một lần",
            complete: "Hoàn thành yêu cầu",
            reject: "Từ chối yêu cầu",
          }[dlg ?? "acknowledge"]
        }
        description={
          dlg === "complete"
            ? EFFECT[r.requestType]
            : dlg === "extend"
              ? "Chỉ gia hạn được một lần, tối đa bằng thời hạn của loại yêu cầu; phải báo người yêu cầu lý do."
              : undefined
        }
        disabled={!note.trim()}
        submitText={
          dlg === "complete" && r.requestType === "delete"
            ? "Xóa dữ liệu"
            : "Xác nhận"
        }
        onSubmit={() =>
          act.mutate({
            method: "put",
            url: EP.ACTION(id, dlg!),
            body:
              dlg === "extend"
                ? { days: Number(days), reason: note }
                : { note },
          })
        }
      >
        {dlg === "extend" && (
          <Field label="Số ngày">
            <Input
              type="number"
              value={days}
              onChange={(e) => setDays(e.target.value)}
            />
          </Field>
        )}
        <Field
          label={
            dlg === "extend"
              ? "Lý do"
              : dlg === "acknowledge"
                ? "Đã trả lời khách thế nào"
                : dlg === "reject"
                  ? "Lý do từ chối (căn cứ pháp lý)"
                  : "Đã làm gì"
          }
          required
        >
          <Textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
