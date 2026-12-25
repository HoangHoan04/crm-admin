import { AB_METRIC, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  Field,
  FormDialog,
  NativeSelect,
  percent,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import { Plus } from "lucide-react";
import { useState } from "react";

const EP = `${API}/ab-tests`;
const F0 = {
  name: "",
  metric: "click_rate",
  sampleSize: "200",
  subjectA: "",
  bodyA: "",
  subjectB: "",
  bodyB: "",
};

/** So sánh hai mẫu tin; chỉ số và cỡ mẫu chốt trước, đủ mẫu mới xem được kết quả (QT-93). */
export default function AbTestPage() {
  const { data } = useGet<any>(EP);
  const act = useAct([[EP]]);
  const [f, setF] = useState<typeof F0 | null>(null);
  const rows: any[] = data?.data ?? [];
  return (
    <BaseView>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={() => setF(F0)}>
          <Plus className="size-3.5" /> Tạo so sánh
        </Button>
        <span className="text-xs text-muted-foreground">
          Tạo ở đây rồi chọn trong bước gửi tin của kịch bản. Mỗi người chỉ nhận
          một mẫu. Kết quả chỉ hiện khi đủ số người đã chốt.
        </span>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {rows.map((t) => {
          const p = t.progress ?? {};
          const done = t.status === "concluded";
          return (
            <Card key={t.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base">{t.name}</CardTitle>
                <CrmTag items={AB_METRIC} code={t.metric} />
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                {(["A", "B"] as const).map((v) => (
                  <div
                    key={v}
                    className={`rounded-md border p-2 ${t.winner === v ? "border-green-600 bg-green-600/5" : ""}`}
                  >
                    <div className="flex justify-between gap-2 font-semibold">
                      <span>
                        Mẫu {v}
                        {t.winner === v ? " (tốt hơn)" : ""}
                      </span>
                      <span>
                        {done
                          ? percent(p[`rate${v}`])
                          : `${p[`sent${v}`] ?? 0}/${t.sampleSize} người`}
                      </span>
                    </div>
                    <div className="line-clamp-2 text-muted-foreground">
                      {t[`subject${v}`] ? `${t[`subject${v}`]}: ` : ""}
                      {t[`body${v}`]}
                    </div>
                  </div>
                ))}
                {done ? (
                  !["A", "B"].includes(t.winner) && (
                    <p>Chênh lệch chưa đủ chắc chắn để nói mẫu nào tốt hơn.</p>
                  )
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="self-start"
                    disabled={!p.ready}
                    title={p.ready ? undefined : "Chưa đủ số người đã chốt"}
                    onClick={() =>
                      act.mutate({
                        method: "put",
                        url: `${EP}/${t.id}/conclude`,
                      })
                    }
                  >
                    Kết luận
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
        {!rows.length && (
          <p className="text-sm text-muted-foreground">Chưa có so sánh nào.</p>
        )}
      </div>
      {f && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setF(null)}
          title="Tạo so sánh hai mẫu tin"
          description="Chỉ số và cỡ mẫu không sửa được sau khi tạo."
          wide
          disabled={!f.name.trim() || !f.bodyA.trim() || !f.bodyB.trim()}
          onSubmit={() =>
            act.mutate({
              method: "post",
              url: EP,
              body: {
                ...f,
                sampleSize: Number(f.sampleSize),
                subjectA: f.subjectA || undefined,
                subjectB: f.subjectB || undefined,
              },
            })
          }
        >
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Tên" required>
              <Input
                value={f.name}
                onChange={(e) => setF({ ...f, name: e.target.value })}
              />
            </Field>
            <Field label="So theo">
              <NativeSelect
                value={f.metric}
                onChange={(v) => v && setF({ ...f, metric: v })}
                options={opts(AB_METRIC)}
              />
            </Field>
            <Field label="Số người mỗi mẫu" hint="Ít nhất 30">
              <Input
                type="number"
                value={f.sampleSize}
                onChange={(e) => setF({ ...f, sampleSize: e.target.value })}
              />
            </Field>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {(["A", "B"] as const).map((v) => (
              <div key={v} className="flex flex-col gap-2">
                <Field label={`Mẫu ${v}`} required>
                  <Input
                    placeholder="Tiêu đề email"
                    value={f[`subject${v}`]}
                    onChange={(e) =>
                      setF({ ...f, [`subject${v}`]: e.target.value })
                    }
                  />
                </Field>
                <Textarea
                  aria-label={`Nội dung mẫu ${v}`}
                  className="h-32"
                  placeholder="Nội dung"
                  value={f[`body${v}`]}
                  onChange={(e) => setF({ ...f, [`body${v}`]: e.target.value })}
                />
              </div>
            ))}
          </div>
        </FormDialog>
      )}
    </BaseView>
  );
}
