import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ApprovalRuleDto } from "@/dto";
import { useRoleSelectBox } from "@/hooks/role";
import { useApprovalRules, useSaveApprovalRules } from "@/hooks/sales";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

/** QT-29: ma trận duyệt theo tổng chiết khấu so với giá gốc. */
export default function ApprovalRulesPage() {
  const { data, isLoading } = useApprovalRules();
  const save = useSaveApprovalRules();
  const { data: roles } = useRoleSelectBox();
  const [rules, setRules] = useState<ApprovalRuleDto[]>([]);
  useEffect(
    () =>
      setRules(
        data.map((r) => ({
          ...r,
          maxDiscountPercent: Number(r.maxDiscountPercent),
        })),
      ),
    [data],
  );
  const set = (i: number, patch: Partial<ApprovalRuleDto>) =>
    setRules((a) => a.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));

  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ma trận duyệt chiết khấu</CardTitle>
          <p className="text-sm text-muted-foreground">
            Duyệt theo <b>tổng</b> mức giảm so với giá gốc (chiết khấu dòng +
            chiết khấu đơn), không theo từng loại. Bán dưới giá sàn luôn cần mức
            cao nhất. Người có vai trò của mức cao hơn duyệt được mức thấp hơn.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr>
                <th className="py-2">Mức</th>
                <th>Tên</th>
                <th>Tổng CK tối đa (%)</th>
                <th>Vai trò được duyệt</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rules.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="w-16 py-2">{r.level}</td>
                  <td className="py-2 pr-2">
                    <Input
                      value={r.name}
                      onChange={(e) => set(i, { name: e.target.value })}
                    />
                  </td>
                  <td className="w-40 py-2 pr-2">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      className="text-right"
                      value={r.maxDiscountPercent}
                      onChange={(e) =>
                        set(i, { maxDiscountPercent: Number(e.target.value) })
                      }
                    />
                  </td>
                  <td className="py-2 pr-2">
                    {r.level === 0 ? (
                      <span className="text-muted-foreground">
                        Nhân viên tự quyết
                      </span>
                    ) : (
                      <select
                        className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"
                        value={r.approverRoleCode ?? ""}
                        onChange={(e) =>
                          set(i, { approverRoleCode: e.target.value })
                        }
                      >
                        <option value="">— Chọn vai trò —</option>
                        {(roles as any[]).map((ro) => (
                          <option key={ro.id ?? ro.value} value={ro.code}>
                            {ro.name ?? ro.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td>
                    {i > 0 && i === rules.length - 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setRules((a) => a.slice(0, -1))}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setRules((a) => [
                  ...a,
                  {
                    level: a.length,
                    name: "",
                    maxDiscountPercent: 100,
                    approverRoleCode: "",
                  },
                ])
              }
            >
              <Plus className="size-3.5" /> Thêm mức
            </Button>
            <Button
              disabled={save.isLoading}
              onClick={() =>
                save.mutate(
                  rules.map((r) => ({
                    level: r.level,
                    name: r.name,
                    maxDiscountPercent: Number(r.maxDiscountPercent),
                    approverRoleCode: r.approverRoleCode || undefined,
                  })),
                )
              }
            >
              Lưu ma trận
            </Button>
          </div>
        </CardContent>
      </Card>
    </BaseView>
  );
}
