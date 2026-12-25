import { LEAD_SIGNAL } from "@/common/enums";
import { Field, RemoteSelect } from "@/components/crm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { LeadDto } from "@/dto";
import { API_ENDPOINTS } from "@/services/endpoint";

export type Qualify = Pick<
  LeadDto,
  "signals" | "bant" | "territoryId" | "productId" | "autoAssign"
>;
export const BANT: [keyof NonNullable<LeadDto["bant"]>, string, string][] = [
  ["budget", "Ngân sách", "Khách dự chi bao nhiêu"],
  ["authority", "Người quyết định", "Ai duyệt mua"],
  ["need", "Nhu cầu", "Cần giải quyết việc gì"],
  ["timeline", "Thời điểm mua", "Khi nào cần có"],
];

/** Dấu hiệu chấm điểm và bốn câu hỏi đánh giá tiềm năng (NV-02). */
export function QualifyCard({
  value,
  onChange,
  isEdit,
}: {
  value: Qualify;
  onChange: (v: Qualify) => void;
  isEdit: boolean;
}) {
  const signals = value.signals ?? [];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Đánh giá tiềm năng</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field
          label="Dấu hiệu"
          hint="Điểm và mức nóng, ấm, lạnh tự tính từ các dấu hiệu này."
        >
          <div className="grid gap-2 md:grid-cols-3">
            {Object.values(LEAD_SIGNAL).map((s) => (
              <label key={s.code} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={signals.includes(s.code)}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      signals: e.target.checked
                        ? [...signals, s.code]
                        : signals.filter((x) => x !== s.code),
                    })
                  }
                />
                {s.name}
              </label>
            ))}
          </div>
        </Field>
        <div className="grid gap-3 md:grid-cols-4">
          {BANT.map(([k, label, hint]) => (
            <Field key={k} label={label}>
              <Input
                placeholder={hint}
                value={value.bant?.[k] ?? ""}
                onChange={(e) =>
                  onChange({
                    ...value,
                    bant: { ...value.bant, [k]: e.target.value },
                  })
                }
              />
            </Field>
          ))}
          <Field label="Khu vực">
            <RemoteSelect
              url={API_ENDPOINTS.TERRITORY.SELECT_BOX}
              value={value.territoryId}
              onChange={(v) =>
                onChange({ ...value, territoryId: v || undefined })
              }
              placeholder="Chưa rõ"
            />
          </Field>
          <Field label="Hàng quan tâm">
            <RemoteSelect
              url={API_ENDPOINTS.PRODUCT.SELECT_BOX}
              value={value.productId}
              onChange={(v) =>
                onChange({ ...value, productId: v || undefined })
              }
              placeholder="Chưa rõ"
            />
          </Field>
        </div>
        {!isEdit && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.autoAssign ?? false}
              onChange={(e) =>
                onChange({ ...value, autoAssign: e.target.checked })
              }
            />
            Tự chia cho nhân viên theo quy tắc (bỏ qua khi đã chọn người giao)
          </label>
        )}
      </CardContent>
    </Card>
  );
}
