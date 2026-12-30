import { ROUTES } from "@/common/constants";
import {
  DELIVERY_STATUS,
  enumLabel,
  HOLD_REASON,
  ORDER_STATUS,
} from "@/common/enums";
import {
  CrmTag,
  dmy,
  dmyhm,
  InfoItem,
  PrintButton,
  money,
  percent,
  PromptDialog,
} from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { orderHooks, useOrderAction } from "@/hooks/sales";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Edit,
  History,
  Info,
  LockOpen,
  Trash2,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OrderFinanceTab from "./FinanceTab";

const R = ROUTES.MAIN.SALES.children.SALES_ORDER;

export default function DetailOrderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: o, isLoading } = orderHooks.useDetail(id);
  const { onRemove } = orderHooks.useRemove(() => navigate(R.path));
  const act = useOrderAction();
  const [dialog, setDialog] = useState<"release" | "close" | null>(null);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  const [deliver, setDeliver] = useState<Record<string, string>>({});
  const [ref, setRef] = useState("");
  const [busy, setBusy] = useState(false);

  if (isLoading) return <BaseView isLoading />;
  if (!o)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy đơn hàng
        </div>
      </BaseView>
    );
  const run = (action: string, body?: unknown) =>
    act.mutate({ id: o.id, action, body });
  const s = o.status;
  const credit = o.credit;
  // Kho vận báo số giao của hàng; ở đây chỉ còn dòng dịch vụ là ghi tay được.
  const manualLines = (o.lines ?? []).filter(
    (l) => !o.wmsManaged || l.product?.isService,
  );
  const vn = (v: string | number | null | undefined) =>
    v == null ? "—" : Number(v).toLocaleString("vi-VN");

  const submitDelivery = async () => {
    const lines = Object.entries(deliver)
      .filter(([, v]) => Number(v) > 0)
      .map(([lineId, v]) => ({ lineId, qty: Number(v) }));
    if (!lines.length) return;
    setBusy(true);
    try {
      await run("delivery", { lines, reference: ref || undefined });
      setDeliveryOpen(false);
      setDeliver({});
      setRef("");
    } catch {
      /* toast đã hiện */
    } finally {
      setBusy(false);
    }
  };

  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">Đơn hàng {o.code}</h2>
                  <CrmTag items={ORDER_STATUS} code={s} />
                  <CrmTag items={DELIVERY_STATUS} code={o.deliveryStatus} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  <button
                    className="hover:underline"
                    onClick={() =>
                      navigate(
                        ROUTES.MAIN.CUSTOMER_MANAGER.children.CUSTOMER.children.DETAIL.path.replace(
                          ":id",
                          o.customerId,
                        ),
                      )
                    }
                  >
                    {o.customer?.name}
                  </button>{" "}
                  · Phụ trách: {o.ownerEmployee?.fullName ?? "—"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {s === "draft" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      navigate(R.children.EDIT.path.replace(":id", o.id))
                    }
                  >
                    <Edit className="size-3.5" /> Sửa
                  </Button>
                )}
                {s === "draft" && (
                  <Button size="sm" onClick={() => run("confirm")}>
                    <CheckCircle2 className="size-3.5" /> Xác nhận
                  </Button>
                )}
                {s === "on_hold" && (
                  <Button size="sm" onClick={() => setDialog("release")}>
                    <LockOpen className="size-3.5" /> Mở tạm giữ
                  </Button>
                )}
                {["confirmed", "in_progress"].includes(s) &&
                  manualLines.some(
                    (l) => Number(l.deliveredQty) < Number(l.qty),
                  ) && (
                    <Button size="sm" onClick={() => setDeliveryOpen(true)}>
                      <Truck className="size-3.5" />{" "}
                      {o.wmsManaged
                        ? "Ghi nhận dịch vụ đã làm"
                        : "Ghi nhận giao hàng"}
                    </Button>
                  )}
                {!["closed", "cancelled", "completed", "draft"].includes(s) && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDialog("close")}
                  >
                    <XCircle className="size-3.5" />{" "}
                    {o.deliveryStatus === "none"
                      ? "Hủy đơn"
                      : "Đóng phần còn lại"}
                  </Button>
                )}
                {s === "draft" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(o.id)}
                  >
                    <Trash2 className="size-3.5" /> Xóa
                  </Button>
                )}
                <PrintButton path="sales-orders" id={o.id} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(-1)}
                >
                  <ArrowLeft className="size-3.5" /> Quay lại
                </Button>
              </div>
            </CardContent>
          </Card>

          {s === "on_hold" && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
              <AlertTriangle className="mt-0.5 size-4 text-amber-600" />
              <div>
                <b>Tạm giữ: {enumLabel(HOLD_REASON, o.holdReason)}.</b>{" "}
                {o.holdNote} Cần kế toán công nợ hoặc giám đốc mở.
              </div>
            </div>
          )}

          {o.wmsManaged && (
            <div className="rounded-lg border p-3 text-sm">
              {o.wmsNo ? (
                <>
                  Số đơn bên Kho vận: <b>{o.wmsNo}</b>.
                  {["confirmed", "in_progress"].includes(s) &&
                    " Số giao và hóa đơn tự cập nhật khi kho xuất hàng."}
                </>
              ) : (
                "Đã chuyển sang Kho vận, đang chờ kho nhận. Quá vài phút chưa có số đơn kho thì xem trang Nối Kho vận."
              )}
              {o.lines?.some((l) => Number(l.shortageQty) > 0) && (
                <span className="mt-1 block text-amber-700">
                  Kho đang thiếu hàng cho đơn, xem cột Thiếu bên dưới.
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent className="grid grid-cols-2 gap-5 p-6 md:grid-cols-3">
                <InfoItem label="Ngày đặt" value={dmy(o.orderDate)} />
                <InfoItem
                  label="Giao dự kiến"
                  value={dmy(o.expectedDeliveryDate)}
                />
                <InfoItem
                  label="Điều khoản"
                  value={o.paymentTerm?.name ?? "—"}
                />
                <InfoItem label="Đặt cọc" value={money(o.depositAmount)} />
                <InfoItem
                  label="Báo giá"
                  value={
                    o.quotation ? (
                      <button
                        className="hover:underline"
                        onClick={() =>
                          navigate(
                            ROUTES.MAIN.SALES.children.QUOTATION.children.DETAIL.path.replace(
                              ":id",
                              o.quotation!.id,
                            ),
                          )
                        }
                      >
                        {o.quotation.code} lần {o.quotation.revision}
                      </button>
                    ) : (
                      "Tạo thẳng"
                    )
                  }
                />
                <InfoItem
                  label="Người liên hệ"
                  value={o.contact?.fullName ?? "—"}
                />
                <InfoItem
                  label="Địa chỉ giao"
                  value={o.shipToAddress || "—"}
                  className="col-span-2 md:col-span-3"
                />
                {o.closeReason && (
                  <InfoItem
                    label="Lý do đóng/hủy"
                    value={o.closeReason}
                    className="col-span-2 md:col-span-3"
                  />
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Hạn mức nợ của khách
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                {credit?.credit ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hạn mức</span>
                      <b>{money(credit.credit.creditLimit)}</b>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Nợ dự kiến</span>
                      <b>{money(credit.exposure)}</b>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Còn được</span>
                      <b
                        className={
                          Number(credit.available) < 0 ? "text-red-600" : ""
                        }
                      >
                        {money(credit.available)}
                      </b>
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground">
                    Khách chưa có hạn mức — không kiểm tra khi xác nhận.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hàng hóa</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-sm">
                <thead className="bg-muted text-left text-xs text-muted-foreground">
                  <tr>
                    {[
                      "#",
                      "Hàng hóa",
                      "ĐVT",
                      "SL đặt",
                      "Đã giao",
                      ...(o.wmsManaged ? ["Kho giữ", "Thiếu"] : []),
                      "Giá gốc",
                      "Giá thực",
                      "Thành tiền",
                      "Thuế",
                    ].map((h) => (
                      <th key={h} className="px-3 py-2">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(o.lines ?? []).map((l) => (
                    <tr key={l.id} className="border-t">
                      <td className="px-3 py-2">{l.lineNo}</td>
                      <td className="px-3 py-2">{l.description}</td>
                      <td className="px-3 py-2">{l.uomCode}</td>
                      <td className="px-3 py-2 text-right">
                        {Number(l.qty).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {Number(l.deliveredQty).toLocaleString("vi-VN")}
                      </td>
                      {o.wmsManaged && (
                        <>
                          <td className="px-3 py-2 text-right">
                            {vn(l.reservedQty)}
                          </td>
                          <td
                            className={`px-3 py-2 text-right ${Number(l.shortageQty) > 0 ? "font-semibold text-amber-700" : ""}`}
                          >
                            {vn(l.shortageQty)}
                          </td>
                        </>
                      )}
                      <td className="px-3 py-2 text-right">
                        {money(l.listPrice)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {money(l.unitPrice)}
                      </td>
                      <td className="px-3 py-2 text-right font-medium">
                        {money(l.netAmount)}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {percent(l.taxRate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="ml-auto mt-4 w-full max-w-sm text-sm">
                {[
                  ["Tổng tiền hàng", money(o.grossAmount)],
                  ["Chiết khấu", `−${money(o.discountAmount)}`],
                  ...(o.promotions ?? []).map((p) => [
                    `gồm ${p.name}${p.couponCode ? ` (${p.couponCode})` : ""}`,
                    `−${money(p.amount)}`,
                  ]),
                  ["Trước thuế", money(o.netAmount)],
                  ["Thuế GTGT", money(o.taxAmount)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1">
                    <span className="text-muted-foreground">{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
                <div className="flex justify-between border-t py-1 text-base font-bold">
                  <span>Tổng thanh toán</span>
                  <span>{money(o.grandTotal)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {!!o.approvals?.length && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Lịch sử xử lý</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-1 text-sm">
                {o.approvals.map((a) => (
                  <div key={a.id}>
                    <b>
                      {{
                        submit: "Xác nhận",
                        release: "Mở tạm giữ",
                        cancel: "Hủy/đóng",
                      }[a.action] ?? a.action}
                    </b>{" "}
                    · {a.actorName} · {dmyhm(a.actedAt)}
                    {a.comment ? ` · ${a.comment}` : ""}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      ),
    },
    {
      key: "finance",
      title: "Hóa đơn, thu tiền & hoa hồng",
      icon: <Wallet className="size-3.5" />,
      content: <OrderFinanceTab order={o} />,
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="SalesOrderEntity"
          entityId={o.id}
          title={`Lịch sử: ${o.code}`}
        />
      ),
    },
  ];

  return (
    <>
      <BaseView tabs={tabs} />
      <PromptDialog
        open={dialog === "release"}
        onOpenChange={(v) => !v && setDialog(null)}
        title="Mở tạm giữ đơn hàng"
        description="Chỉ kế toán công nợ hoặc giám đốc được mở (QT-33)."
        fields={[
          {
            name: "comment",
            label: "Căn cứ mở",
            type: "textarea",
            required: true,
          },
        ]}
        onSubmit={(v) => run("release-hold", v)}
      />
      <PromptDialog
        open={dialog === "close"}
        onOpenChange={(v) => !v && setDialog(null)}
        title={
          o.deliveryStatus === "none" ? "Hủy đơn hàng" : "Đóng phần còn lại"
        }
        description={
          o.deliveryStatus === "none"
            ? undefined
            : "Đơn đã giao một phần không hủy được; phần chưa giao sẽ đóng lại (QT-35)."
        }
        destructive
        fields={[
          { name: "comment", label: "Lý do", type: "textarea", required: true },
        ]}
        onSubmit={(v) => run("close", v)}
      />
      <Dialog open={deliveryOpen} onOpenChange={setDeliveryOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Ghi nhận giao hàng</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            {manualLines.map((l) => {
              const remaining = Number(l.qty) - Number(l.deliveredQty);
              return (
                <div key={l.id} className="flex items-center gap-3 text-sm">
                  <div className="flex-1">
                    {l.description}
                    <div className="text-xs text-muted-foreground">
                      Còn {remaining.toLocaleString("vi-VN")} {l.uomCode}
                      {Number(l.overDeliveryPercent) > 0
                        ? ` · cho giao dư ${percent(l.overDeliveryPercent)}`
                        : ""}
                    </div>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    className="w-28 text-right"
                    value={deliver[l.id] ?? ""}
                    placeholder="0"
                    onChange={(e) =>
                      setDeliver((d) => ({ ...d, [l.id]: e.target.value }))
                    }
                  />
                </div>
              );
            })}
            <Input
              placeholder="Số phiếu xuất kho (nếu có)"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeliveryOpen(false)}>
              Hủy
            </Button>
            <Button disabled={busy} onClick={submitDelivery}>
              Ghi nhận
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
