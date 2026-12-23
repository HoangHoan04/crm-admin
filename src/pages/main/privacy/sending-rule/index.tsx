import { MSG_CHANNEL, opts } from "@/common/enums";
import { dmy, Field, FormDialog, NativeSelect } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import dayjs from "dayjs";
import { Plus } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.SENDING_RULE;

/** Giới hạn gửi có ngày hiệu lực (QT-61): đổi giới hạn bằng cách thêm bản mới, không sửa bản cũ. */
export default function SendingRulePage() {
  const { data: res, isLoading } = useGet<{ data: any[] }>(EP.ROOT);
  const data = res?.data;
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    channel: "sms",
    maxPer24h: "3",
    allowedFrom: "07:00",
    allowedTo: "22:00",
    effectiveFrom: dayjs().add(1, "day").format("YYYY-MM-DD"),
    legalBasis: "",
  });
  const act = useAct([[EP.ROOT]]);
  const today = dayjs().format("YYYY-MM-DD");
  const isActive = (r: any) =>
    r.effectiveFrom <= today && (!r.effectiveTo || r.effectiveTo >= today);
  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">
              Giới hạn gửi tin quảng cáo
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Mặc định theo Nghị định 91/2020: SMS 3 tin/24 giờ, 7:00–22:00; gọi
              1 cuộc/24 giờ, 8:00–17:00; email 3 thư/24 giờ. Đã có dự thảo nghị
              định mới, kiểm tra trước khi áp dụng.
            </p>
          </div>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Thêm giới hạn mới
          </Button>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                {[
                  "Kênh",
                  "Tối đa 24 giờ",
                  "Khung giờ",
                  "Hiệu lực từ",
                  "Đến",
                  "Căn cứ",
                  "",
                ].map((h) => (
                  <th key={h} className="py-2 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data ?? []).map((r) => (
                <tr
                  key={r.id}
                  className={`border-t ${isActive(r) ? "" : "text-muted-foreground"}`}
                >
                  <td className="py-2 pr-3">{MSG_CHANNEL[r.channel]?.name}</td>
                  <td className="py-2 pr-3">{r.maxPer24h}</td>
                  <td className="py-2 pr-3">
                    {r.allowedFrom
                      ? `${r.allowedFrom}–${r.allowedTo}`
                      : "Không giới hạn"}
                  </td>
                  <td className="py-2 pr-3">{dmy(r.effectiveFrom)}</td>
                  <td className="py-2 pr-3">
                    {r.effectiveTo ? dmy(r.effectiveTo) : "—"}
                  </td>
                  <td className="py-2 pr-3">{r.legalBasis}</td>
                  <td className="py-2">
                    {isActive(r) ? (
                      <b className="text-emerald-600">Đang áp dụng</b>
                    ) : r.effectiveFrom > today ? (
                      "Sắp áp dụng"
                    ) : (
                      "Hết hiệu lực"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Thêm giới hạn có ngày hiệu lực"
        description="Bản đang dùng sẽ tự hết hiệu lực vào hôm trước ngày bắt đầu của bản mới."
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              ...f,
              maxPer24h: Number(f.maxPer24h),
              allowedFrom: f.allowedFrom || undefined,
              allowedTo: f.allowedTo || undefined,
              legalBasis: f.legalBasis || undefined,
            },
          })
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Kênh">
            <NativeSelect
              value={f.channel}
              onChange={(v) => setF({ ...f, channel: v || "sms" })}
              options={opts(MSG_CHANNEL)}
              placeholder="SMS"
            />
          </Field>
          <Field label="Tối đa trong 24 giờ">
            <Input
              type="number"
              value={f.maxPer24h}
              onChange={(e) => setF({ ...f, maxPer24h: e.target.value })}
            />
          </Field>
          <Field label="Từ giờ" hint="Bỏ trống cả hai nếu không giới hạn giờ">
            <Input
              type="time"
              value={f.allowedFrom}
              onChange={(e) => setF({ ...f, allowedFrom: e.target.value })}
            />
          </Field>
          <Field label="Đến giờ">
            <Input
              type="time"
              value={f.allowedTo}
              onChange={(e) => setF({ ...f, allowedTo: e.target.value })}
            />
          </Field>
          <Field label="Hiệu lực từ">
            <Input
              type="date"
              value={f.effectiveFrom}
              onChange={(e) => setF({ ...f, effectiveFrom: e.target.value })}
            />
          </Field>
          <Field label="Căn cứ">
            <Input
              value={f.legalBasis}
              onChange={(e) => setF({ ...f, legalBasis: e.target.value })}
              placeholder="Số văn bản"
            />
          </Field>
        </div>
      </FormDialog>
    </BaseView>
  );
}
