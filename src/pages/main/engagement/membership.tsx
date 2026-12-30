import {
  API,
  dmy,
  dmyhm,
  Field,
  FormDialog,
  money,
  NativeSelect,
  RemoteSelect,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet } from "@/hooks/_api";
import dayjs from "dayjs";
import { Loader2, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";

const EP = `${API}/membership`;
const TIERS = `${EP}/tiers`;
const BOX = `${API}/customer-tiers`;

export function TierTag({ tier }: { tier: { name: string; color: string } }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-semibold">
      <span
        className="size-2 rounded-full"
        style={{ backgroundColor: tier.color }}
      />
      {tier.name}
    </span>
  );
}

/** Hạng thành viên của một khách, dùng trong chi tiết khách hàng. */
export function CustomerTierCard({ customerId }: { customerId: string }) {
  const url = `${BOX}/customers/${customerId}`;
  const d = useGet<any>(url).data?.data;
  const act = useAct([[url]]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    tierId: "",
    holdUntil: dayjs().add(1, "year").format("YYYY-MM-DD"),
    note: "",
  });
  if (!d?.enabled) return null;
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          Hạng thành viên
          {d.tier ? (
            <TierTag tier={d.tier} />
          ) : (
            <span className="text-sm font-normal text-muted-foreground">
              Chưa có hạng
            </span>
          )}
        </CardTitle>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setF({ ...f, tierId: d.tier?.id ?? "", note: "" });
            setOpen(true);
          }}
        >
          Xếp hạng tay
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 text-sm">
        <p>
          Doanh số {d.lookbackMonths} tháng gần nhất: <b>{money(d.revenue)}</b>
          {d.next && (
            <>
              . Còn <b>{money(d.next.missing)}</b> nữa thì lên hạng{" "}
              {d.next.name}
            </>
          )}
        </p>
        {d.tier && d.holdUntil && <p>Giữ hạng đến {dmy(d.holdUntil)}.</p>}
        {d.tier?.benefits && (
          <p className="whitespace-pre-line text-muted-foreground">
            {d.tier.benefits}
          </p>
        )}
        {d.history.length > 0 && (
          <details>
            <summary className="cursor-pointer text-primary">
              Lịch sử hạng
            </summary>
            <ul className="mt-1 flex flex-col gap-1">
              {d.history.map((h: any) => (
                <li key={h.id}>
                  {dmyhm(h.createdDate)}: {h.fromName ?? "chưa có hạng"} sang{" "}
                  <b>{h.toName ?? "không hạng"}</b>
                  {h.note ? ` (${h.note})` : ""}
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardContent>
      {open && (
        <FormDialog
          open
          onOpenChange={setOpen}
          title="Xếp hạng tay"
          description="Hệ thống không hạ hạng này trước ngày đã chọn. Khách đủ doanh số thì vẫn được lên hạng."
          disabled={!f.note.trim() || !f.holdUntil}
          onSubmit={() =>
            act.mutate({
              method: "put",
              url: `${EP}/customers/${customerId}`,
              body: { ...f, tierId: f.tierId || null },
            })
          }
        >
          <Field label="Hạng">
            <RemoteSelect
              url={`${BOX}/select-box`}
              value={f.tierId}
              placeholder="Không hạng"
              onChange={(tierId) => setF({ ...f, tierId })}
            />
          </Field>
          <Field label="Giữ đến ngày" required>
            <Input
              type="date"
              value={f.holdUntil}
              onChange={(e) => setF({ ...f, holdUntil: e.target.value })}
            />
          </Field>
          <Field label="Lý do" required>
            <Input
              maxLength={400}
              value={f.note}
              onChange={(e) => setF({ ...f, note: e.target.value })}
            />
          </Field>
        </FormDialog>
      )}
    </Card>
  );
}

function TierForm({ row, onClose }: { row: any; onClose: () => void }) {
  const [f, setF] = useState({
    code: row.code ?? "",
    name: row.name ?? "",
    minRevenue: String(row.minRevenue ?? ""),
    pointMultiplier: String(row.pointMultiplier ?? "1"),
    benefits: row.benefits ?? "",
    color: row.color ?? "#6b7280",
  });
  const act = useAct([[TIERS], [`${BOX}/select-box`]]);
  const txt = (k: keyof typeof f, type = "text") => (
    <Input
      type={type}
      value={f[k]}
      onChange={(e) => setF({ ...f, [k]: e.target.value })}
    />
  );
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title={row.id ? "Sửa hạng" : "Thêm hạng"}
      disabled={!f.code || !f.name || f.minRevenue === ""}
      onSubmit={() =>
        act.mutate({
          method: row.id ? "put" : "post",
          url: row.id ? `${TIERS}/${row.id}` : TIERS,
          body: {
            ...f,
            minRevenue: Number(f.minRevenue),
            pointMultiplier: Number(f.pointMultiplier),
          },
        })
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Mã" required>
          {txt("code")}
        </Field>
        <Field label="Tên" required>
          {txt("name")}
        </Field>
        <Field label="Doanh số từ" required hint="Trước thuế, trong kỳ xét">
          {txt("minRevenue", "number")}
        </Field>
        <Field label="Nhân điểm tích" hint="1 là như thường, 2 là gấp đôi">
          {txt("pointMultiplier", "number")}
        </Field>
        <Field label="Màu">{txt("color", "color")}</Field>
      </div>
      <Field label="Quyền lợi">
        <Textarea
          maxLength={2000}
          value={f.benefits}
          onChange={(e) => setF({ ...f, benefits: e.target.value })}
        />
      </Field>
    </FormDialog>
  );
}

function Config({ config }: { config: any }) {
  const act = useAct([[TIERS]]);
  const [f, setF] = useState({
    enabled: config.enabled as boolean,
    lookbackMonths: String(config.lookbackMonths),
    holdMonths: String(config.holdMonths),
  });
  const n = (k: "lookbackMonths" | "holdMonths") => (
    <Input
      type="number"
      min={k === "holdMonths" ? 0 : 1}
      max={60}
      value={f[k]}
      onChange={(e) => setF({ ...f, [k]: e.target.value })}
    />
  );
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-md border p-4">
      <Field label="Chương trình">
        <NativeSelect
          value={f.enabled ? "1" : "0"}
          options={[
            { value: "1", label: "Đang chạy" },
            { value: "0", label: "Đang tắt" },
          ]}
          onChange={(v) => setF({ ...f, enabled: v === "1" })}
        />
      </Field>
      <Field label="Xét doanh số (tháng gần nhất)">{n("lookbackMonths")}</Field>
      <Field label="Giữ hạng ít nhất (tháng)">{n("holdMonths")}</Field>
      <Button
        disabled={act.isLoading}
        onClick={() =>
          void act
            .mutate({
              method: "put",
              url: `${EP}/config`,
              body: {
                enabled: f.enabled,
                lookbackMonths: Number(f.lookbackMonths),
                holdMonths: Number(f.holdMonths),
              },
            })
            .catch(() => undefined)
        }
      >
        Lưu
      </Button>
    </div>
  );
}

/** Hạng thành viên theo doanh số (K-09). */
export default function MembershipPage() {
  const { data } = useGet<any>(TIERS);
  const tiers: any[] = data?.data ?? [];
  const act = useAct([[TIERS]]);
  const [row, setRow] = useState<any>(null);
  if (!data) return <BaseView>{null}</BaseView>;
  return (
    <BaseView>
      <div className="flex flex-col gap-4">
        <Config config={data.config} />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setRow({})}>
            <Plus className="size-4" /> Thêm hạng
          </Button>
          <Button
            variant="outline"
            disabled={!data.config.enabled || !tiers.length || act.isLoading}
            onClick={() =>
              void act
                .mutate({
                  method: "post",
                  url: `${EP}/review`,
                  timeout: 120000,
                })
                .catch(() => undefined)
            }
          >
            {act.isLoading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            Xét hạng ngay
          </Button>
          <span className="text-sm text-muted-foreground">
            Hệ thống tự xét lúc 1:30 mỗi đêm. Đủ doanh số thì lên hạng ngay, hết
            hạn giữ mới xuống hạng.
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {tiers.map((t) => (
            <Card key={t.id}>
              <CardContent className="flex flex-col gap-2 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <TierTag tier={t} />
                  <div>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Sửa hạng ${t.name}`}
                      onClick={() => setRow(t)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Xóa hạng ${t.name}`}
                      onClick={() => {
                        if (confirm(`Xóa hạng "${t.name}"?`))
                          void act
                            .mutate({
                              method: "delete",
                              url: `${TIERS}/${t.id}`,
                            })
                            .catch(() => undefined);
                      }}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
                <div>
                  Doanh số từ <b>{money(t.minRevenue)}</b>
                </div>
                <div>
                  {t.customers} khách
                  {t.pointMultiplier > 1 &&
                    ` · điểm tích × ${t.pointMultiplier}`}
                </div>
                {t.benefits && (
                  <p className="whitespace-pre-line text-muted-foreground">
                    {t.benefits}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
          {!tiers.length && (
            <p className="text-sm text-muted-foreground">Chưa có hạng nào.</p>
          )}
        </div>
      </div>
      {row && <TierForm row={row} onClose={() => setRow(null)} />}
    </BaseView>
  );
}
