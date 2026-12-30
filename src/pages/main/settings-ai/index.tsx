import { API, dmyhm, Field } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/ai-settings`;

function Toggle({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex items-start gap-2 text-sm">
      <input
        type="checkbox"
        className="mt-1"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        {label}
        {hint && <span className="block text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}

/** Bật tắt trợ lý AI và bộ tiêu chí chấm cuộc gọi. */
export default function AiSettingPage() {
  const { data, isLoading } = useGet<any>(EP);
  const { data: st } = useGet<any>(`${API}/ai/status`);
  const [edit, setEdit] = useState<any>(null);
  const act = useAct([[EP], [`${API}/ai/status`]], () => setEdit(null));
  const saved = data?.data;
  const c = edit ?? saved;
  if (isLoading || !c) return <BaseView isLoading />;
  const set = (p: object) => setEdit({ ...c, ...p });
  const crit = (i: number, p: object) =>
    set({
      criteria: c.criteria.map((x: any, k: number) =>
        k === i ? { ...x, ...p } : x,
      ),
    });
  const needLegal = c.calls && !(saved.calls && saved.legalAt);
  const total = c.criteria.reduce(
    (s: number, x: any) => s + (Number(x.weight) || 0),
    0,
  );
  const bad =
    !c.criteria.length ||
    c.criteria.some((x: any) => !x.name.trim() || !(Number(x.weight) > 0)) ||
    (needLegal && !c.legalConfirmed);
  return (
    <BaseView>
      <div className="flex max-w-3xl flex-col gap-4 pb-6">
        {st?.data && !st.data.core && (
          <div className="rounded-md border border-amber-300 p-3 text-sm">
            CRM chưa nối với Core nên AI chưa chạy được. Khóa của nhà cung cấp
            AI khai ở Core Admin, CRM không giữ khóa.
          </div>
        )}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bán hàng</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Toggle
              label="Tóm tắt khách hàng và soạn báo giá từ tin nhắn"
              hint="Dữ liệu mua hàng, công nợ, hoạt động được gửi tới nhà cung cấp AI. Tên khách, số điện thoại, email được bỏ hoặc che trước khi gửi, trừ tên người nằm trong ghi chú."
              checked={c.sales}
              onChange={(sales) => set({ sales })}
            />
            <Toggle
              label="Đọc danh thiếp trên điện thoại"
              hint="Ảnh danh thiếp được gửi tới nhà cung cấp AI để đọc chữ. CRM và Core không lưu ảnh."
              checked={c.card}
              onChange={(card) => set({ card })}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Chấm điểm cuộc gọi</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Toggle
              label="Cho phép chấm điểm cuộc gọi"
              hint="Ghi âm được gửi tới nhà cung cấp AI để chép lời. Lời thoại bị xóa cùng hạn với ghi âm."
              checked={c.calls}
              onChange={(calls) =>
                set({ calls, autoScore: calls && c.autoScore })
              }
            />
            {needLegal && (
              <Toggle
                label="Tôi xác nhận bộ phận pháp lý đã duyệt việc ghi âm, gửi ghi âm cho nhà cung cấp AI và chấm điểm nhân viên"
                checked={!!c.legalConfirmed}
                onChange={(legalConfirmed) => set({ legalConfirmed })}
              />
            )}
            {saved.calls && saved.legalAt && (
              <p className="text-sm text-muted-foreground">
                {saved.legalBy} đã xác nhận pháp lý lúc {dmyhm(saved.legalAt)}.
              </p>
            )}
            <Toggle
              label="Tự chấm mọi cuộc có ghi âm từ 30 giây"
              hint="Tính từ lúc bật, 10 phút chạy một lần. Mỗi cuộc tốn phí AI."
              checked={c.autoScore}
              disabled={!c.calls}
              onChange={(autoScore) => set({ autoScore })}
            />
            <Field
              label="Tiêu chí"
              hint={`Mỗi tiêu chí chấm 0 đến 10, quy về 100 theo trọng số. Tổng trọng số đang là ${total}.`}
            >
              <div className="flex flex-col gap-2">
                {c.criteria.map((x: any, i: number) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      aria-label={`Tiêu chí ${i + 1}`}
                      value={x.name}
                      onChange={(e) => crit(i, { name: e.target.value })}
                    />
                    <Input
                      aria-label={`Trọng số ${i + 1}`}
                      type="number"
                      min={1}
                      max={100}
                      className="w-24"
                      value={x.weight}
                      onChange={(e) => crit(i, { weight: e.target.value })}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label="Bỏ tiêu chí"
                      onClick={() =>
                        set({
                          criteria: c.criteria.filter(
                            (_: any, k: number) => k !== i,
                          ),
                        })
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                {c.criteria.length < 15 && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="self-start"
                    onClick={() =>
                      set({
                        criteria: [...c.criteria, { name: "", weight: 10 }],
                      })
                    }
                  >
                    <Plus className="size-3.5" /> Thêm tiêu chí
                  </Button>
                )}
              </div>
            </Field>
          </CardContent>
        </Card>
        <Button
          className="self-end"
          disabled={!edit || bad || act.isLoading}
          onClick={() =>
            void act
              .mutate({
                method: "put",
                url: EP,
                body: {
                  sales: c.sales,
                  card: c.card,
                  calls: c.calls,
                  autoScore: c.autoScore,
                  legalConfirmed: !!c.legalConfirmed,
                  criteria: c.criteria.map((x: any) => ({
                    name: x.name.trim(),
                    weight: Number(x.weight),
                  })),
                },
              })
              .catch(() => undefined)
          }
        >
          Lưu cài đặt
        </Button>
      </div>
    </BaseView>
  );
}
