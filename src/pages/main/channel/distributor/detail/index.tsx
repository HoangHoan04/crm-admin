import { STOCK_POLICY, opts } from "@/common/enums";
import {
  dmy,
  Field,
  FormDialog,
  InfoItem,
  NativeSelect,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import dayjs from "dayjs";
import { ClipboardList, MapPinPlus } from "lucide-react";
import { useState } from "react";
import { PortalAccounts } from "../PortalAccounts";
import { useParams } from "react-router-dom";

const EP = API_ENDPOINTS.DISTRIBUTOR;
const fmt = (n: number) => n.toLocaleString("vi-VN");

export default function DistributorDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<{ data: any }>(EP.DETAIL(id));
  const d = res?.data;
  const [range, setRange] = useState({
    from: dayjs().subtract(29, "day").format("YYYY-MM-DD"),
    to: dayjs().format("YYYY-MM-DD"),
  });
  const { data: rep } = useGet<{ data: any }>(
    EP.REPORT(id, range.from, range.to),
  );
  const { data: products } = useGet<any[]>(API_ENDPOINTS.PRODUCT.SELECT_BOX);
  const inv = [
    [EP.DETAIL(id)],
    [EP.ROOT],
    [EP.REPORT(id, range.from, range.to)],
  ];
  const act = useAct(inv);
  const [dlg, setDlg] = useState<null | "outlet" | "move" | "end">(null);
  const [outlet, setOutlet] = useState<{ id: string; name: string } | null>(
    null,
  );
  const [o, setO] = useState({
    itemGroupCode: "ALL",
    effectiveFrom: dayjs().format("YYYY-MM-DD"),
    effectiveTo: "",
  });
  const [mv, setMv] = useState({
    productId: "",
    moveType: "adjustment",
    qty: "",
    moveDate: dayjs().format("YYYY-MM-DD"),
    note: "",
  });
  const [endRow, setEndRow] = useState<any>(null);
  const [endDate, setEndDate] = useState(dayjs().format("YYYY-MM-DD"));
  if (isLoading || !d) return <BaseView isLoading />;
  const today = dayjs().format("YYYY-MM-DD");
  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">
              {d.customer?.code} - {d.customer?.name}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm">
              Đơn vượt tồn:
              <NativeSelect
                value={d.stockPolicy}
                onChange={(v) =>
                  v &&
                  act.mutate({
                    method: "patch",
                    url: EP.DETAIL(id),
                    body: { stockPolicy: v },
                  })
                }
                options={opts(STOCK_POLICY)}
                placeholder="Cảnh báo"
              />
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <InfoItem label="Cấp" value={d.level} />
            <InfoItem
              label="Cấp trên"
              value={d.parentDistributor?.name ?? "—"}
            />
            <InfoItem
              label="Điểm bán đang phụ trách"
              value={
                d.outlets.filter(
                  (x: any) =>
                    x.effectiveFrom <= today &&
                    (!x.effectiveTo || x.effectiveTo >= today),
                ).length
              }
            />
            <InfoItem
              label="Tồn hiện tại"
              value={
                d.stock
                  .map((s: any) => `${s.product}: ${fmt(s.qty)}`)
                  .join(" · ") || "—"
              }
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Tồn và tốc độ bán ra</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="date"
                className="h-8 w-40"
                value={range.from}
                onChange={(e) => setRange({ ...range, from: e.target.value })}
              />
              <span>–</span>
              <Input
                type="date"
                className="h-8 w-40"
                value={range.to}
                onChange={(e) => setRange({ ...range, to: e.target.value })}
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDlg("move")}
              >
                <ClipboardList className="size-3.5" /> Ghi tồn / kiểm kê
              </Button>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-right text-xs text-muted-foreground">
                <tr>
                  <th className="py-1 text-left">Hàng</th>
                  <th>Đầu kỳ</th>
                  <th>Nhập</th>
                  <th>Trả công ty</th>
                  <th>Bán ra</th>
                  <th>Điểm bán trả</th>
                  <th>Kiểm kê</th>
                  <th>Cuối kỳ</th>
                  <th>Bán ra / nhập</th>
                  <th>Số ngày tồn</th>
                </tr>
              </thead>
              <tbody className="text-right">
                {(rep?.data?.rows ?? []).map((r: any) => (
                  <tr key={r.productId} className="border-t">
                    <td className="py-1.5 text-left">{r.product}</td>
                    <td>{fmt(r.opening)}</td>
                    <td>{fmt(r.sellIn)}</td>
                    <td>{fmt(r.returnToCompany)}</td>
                    <td>{fmt(r.sellOut)}</td>
                    <td>{fmt(r.outletReturn)}</td>
                    <td>{fmt(r.adjustment)}</td>
                    <td className="font-semibold">{fmt(r.closing)}</td>
                    <td>
                      {r.sellThrough == null
                        ? "—"
                        : `${r.sellThrough.toLocaleString("vi-VN")}%`}
                    </td>
                    <td
                      className={
                        r.daysOfStock > 45 ? "font-semibold text-red-600" : ""
                      }
                    >
                      {r.daysOfStock == null
                        ? "—"
                        : r.daysOfStock.toLocaleString("vi-VN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-xs text-muted-foreground">
              Bán ra / nhập = (bán ra − điểm bán trả) ÷ (nhập − trả công ty). Số
              ngày tồn = cuối kỳ ÷ bán ra bình quân mỗi ngày trong{" "}
              {rep?.data?.days ?? "—"} ngày.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Điểm bán</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setOutlet(null);
                setDlg("outlet");
              }}
            >
              <MapPinPlus className="size-3.5" /> Gán điểm bán
            </Button>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1">Điểm bán</th>
                  <th>Nhóm hàng</th>
                  <th>Từ</th>
                  <th>Đến</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {d.outlets.map((x: any) => (
                  <tr key={x.id} className="border-t">
                    <td className="py-1.5">{x.outlet?.name}</td>
                    <td>
                      {x.itemGroupCode === "ALL" ? "Tất cả" : x.itemGroupCode}
                    </td>
                    <td>{dmy(x.effectiveFrom)}</td>
                    <td>{x.effectiveTo ? dmy(x.effectiveTo) : "—"}</td>
                    <td className="text-right">
                      {!x.effectiveTo && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEndRow(x);
                            setDlg("end");
                          }}
                        >
                          Kết thúc
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <PortalAccounts customerId={id} />
      </div>
      <FormDialog
        open={dlg === "outlet"}
        onOpenChange={(v) => !v && setDlg(null)}
        title="Gán điểm bán"
        description="Một điểm bán chỉ thuộc một nhà phân phối cho mỗi nhóm hàng tại một thời điểm (QT-80). Nếu đang thuộc nhà phân phối khác, dòng cũ sẽ kết thúc vào hôm trước."
        disabled={!outlet}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.OUTLETS(id),
            body: {
              outletId: outlet!.id,
              itemGroupCode: o.itemGroupCode || "ALL",
              effectiveFrom: o.effectiveFrom,
              effectiveTo: o.effectiveTo || undefined,
            },
          })
        }
      >
        <Field label="Điểm bán (khách hàng)" required>
          <SubjectPicker type="customer" value={outlet} onChange={setOutlet} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Nhóm hàng">
            <Input
              value={o.itemGroupCode}
              onChange={(e) => setO({ ...o, itemGroupCode: e.target.value })}
            />
          </Field>
          <Field label="Từ ngày">
            <Input
              type="date"
              value={o.effectiveFrom}
              onChange={(e) => setO({ ...o, effectiveFrom: e.target.value })}
            />
          </Field>
          <Field label="Đến ngày">
            <Input
              type="date"
              value={o.effectiveTo}
              onChange={(e) => setO({ ...o, effectiveTo: e.target.value })}
            />
          </Field>
        </div>
      </FormDialog>
      <FormDialog
        open={dlg === "move"}
        onOpenChange={(v) => !v && setDlg(null)}
        title="Ghi tồn nhà phân phối"
        description="Nhập từ công ty được ghi tự động khi kho giao đơn hàng. Ở đây ghi tồn đầu kỳ, hàng trả công ty và chênh lệch kiểm kê."
        disabled={!mv.productId || !Number(mv.qty)}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.MOVES(id),
            body: { ...mv, qty: Number(mv.qty), note: mv.note || undefined },
          })
        }
      >
        <Field label="Hàng" required>
          <NativeSelect
            value={mv.productId}
            onChange={(v) => setMv({ ...mv, productId: v })}
            options={(products ?? []).map((p: any) => ({
              label: p.label,
              value: p.value,
            }))}
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Loại">
            <NativeSelect
              value={mv.moveType}
              onChange={(v) => setMv({ ...mv, moveType: v || "adjustment" })}
              options={[
                { label: "Kiểm kê (âm nếu thiếu)", value: "adjustment" },
                { label: "Tồn đầu kỳ", value: "opening" },
                { label: "Trả công ty", value: "return_to_company" },
              ]}
              placeholder="Kiểm kê"
            />
          </Field>
          <Field label="Số lượng" required>
            <Input
              type="number"
              value={mv.qty}
              onChange={(e) => setMv({ ...mv, qty: e.target.value })}
            />
          </Field>
          <Field label="Ngày">
            <Input
              type="date"
              value={mv.moveDate}
              onChange={(e) => setMv({ ...mv, moveDate: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Ghi chú">
          <Input
            value={mv.note}
            onChange={(e) => setMv({ ...mv, note: e.target.value })}
          />
        </Field>
      </FormDialog>
      <FormDialog
        open={dlg === "end"}
        onOpenChange={(v) => !v && setDlg(null)}
        title={`Kết thúc phụ trách ${endRow?.outlet?.name ?? ""}`}
        onSubmit={() =>
          act.mutate({
            method: "put",
            url: EP.END_OUTLET(endRow.id),
            body: { effectiveTo: endDate },
          })
        }
      >
        <Field label="Ngày cuối cùng">
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
