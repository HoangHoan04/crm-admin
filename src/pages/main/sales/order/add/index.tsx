import { ROUTES } from "@/common/constants";
import {
  LineItemsEditor,
  PromotionBox,
  RedeemField,
  TotalsBox,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { DocLineInput, SalesOrderDto, SaveOrderDto } from "@/dto";
import { customerHooks, useCustomerOptions } from "@/hooks/customer";
import {
  orderHooks,
  useOrderPreview,
  usePaymentTermOptions,
  useProductOptions,
} from "@/hooks/sales";
import { useDebounced } from "@/hooks/use-debounced";
import { useRouter } from "@/routes/hooks";
import useQuery from "@/routes/hooks/use-query";
import dayjs from "dayjs";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";

const R = ROUTES.MAIN.SALES.children.SALES_ORDER;
const selectCls =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm disabled:opacity-70";

/** Đơn tạo thẳng (không qua báo giá). Đơn từ báo giá chỉ sửa được thông tin giao hàng. */
export function OrderForm({ initData }: { initData?: SalesOrderDto }) {
  const router = useRouter();
  const query = useQuery();
  const isEdit = Boolean(initData?.id);
  const fromQuotation = Boolean(initData?.quotationId);
  const [customerId, setCustomerId] = useState(
    initData?.customerId ?? query.get("customerId") ?? "",
  );
  const { data: customer } = customerHooks.useDetail(customerId || undefined);
  const { data: customers } = useCustomerOptions();
  const { data: products } = useProductOptions();
  const { data: terms } = usePaymentTermOptions();
  const [contactId, setContactId] = useState(initData?.contactId ?? "");
  const [paymentTermId, setPaymentTermId] = useState(
    initData?.paymentTermId ?? "",
  );
  const [expectedDeliveryDate, setDelivery] = useState(
    initData?.expectedDeliveryDate ??
      dayjs().add(7, "day").format("YYYY-MM-DD"),
  );
  const [shipToAddress, setShipTo] = useState(initData?.shipToAddress ?? "");
  const [orderDiscountPercent, setOrderDiscount] = useState<number | undefined>(
    Number(initData?.orderDiscountPercent) || undefined,
  );
  const [couponCodes, setCoupons] = useState<string[]>(
    initData?.couponCodes ?? [],
  );
  const [redeemPoints, setRedeem] = useState<number | undefined>(
    Number(initData?.redeemPoints) || undefined,
  );
  const [note, setNote] = useState(initData?.note ?? "");
  const [lines, setLines] = useState<DocLineInput[]>(
    initData?.lines?.map((l) => ({
      productId: l.productId,
      qty: Number(l.qty),
      listPrice: Number(l.listPrice),
      lineDiscountPercent:
        l.lineDiscountPercent != null
          ? Number(l.lineDiscountPercent)
          : Number(l.qty) * Number(l.listPrice) > 0
            ? Math.round(
                (Number(l.discountAmount) /
                  (Number(l.qty) * Number(l.listPrice))) *
                  10000,
              ) / 100
            : 0,
      overDeliveryPercent: Number(l.overDeliveryPercent),
    })) ?? [{ productId: "", qty: 1 }],
  );

  const payload: SaveOrderDto | null = useMemo(
    () =>
      customerId
        ? {
            customerId,
            contactId: contactId || undefined,
            paymentTermId: paymentTermId || undefined,
            expectedDeliveryDate: expectedDeliveryDate || undefined,
            shipToAddress: shipToAddress || customer?.address || undefined,
            orderDiscountPercent,
            redeemPoints,
            couponCodes,
            note: note || undefined,
            lines: lines.filter((l) => l.productId),
          }
        : null,
    [
      customerId,
      contactId,
      paymentTermId,
      expectedDeliveryDate,
      shipToAddress,
      orderDiscountPercent,
      redeemPoints,
      couponCodes,
      note,
      lines,
      customer?.address,
    ],
  );
  const previewBody = useDebounced(payload && !fromQuotation ? payload : null);
  const preview = useOrderPreview(previewBody);
  const { onCreate, isLoading: creating } = orderHooks.useCreate((res: any) =>
    res?.data?.id
      ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
      : router.back(),
  );
  const { onUpdate, isLoading: updating } = orderHooks.useUpdate(() =>
    router.back(),
  );

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isEdit ? `Sửa đơn ${initData?.code}` : "Tạo đơn hàng"}
            </CardTitle>
            {fromQuotation && (
              <p className="text-sm text-muted-foreground">
                Đơn lập từ báo giá: hàng và giá giữ nguyên, chỉ sửa thông tin
                giao hàng.
              </p>
            )}
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>Khách hàng *</Label>
              <select
                className={selectCls}
                value={customerId}
                disabled={isEdit}
                onChange={(e) => setCustomerId(e.target.value)}
              >
                <option value="">— Chọn khách hàng —</option>
                {customers.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
                {customer &&
                  !customers.some((c) => c.value === customer.id) && (
                    <option value={customer.id}>{customer.name}</option>
                  )}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Người liên hệ</Label>
              <select
                className={selectCls}
                value={contactId}
                disabled={fromQuotation}
                onChange={(e) => setContactId(e.target.value)}
              >
                <option value="">—</option>
                {(customer?.contacts ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Điều khoản thanh toán</Label>
              <select
                className={selectCls}
                value={paymentTermId}
                onChange={(e) => setPaymentTermId(e.target.value)}
              >
                <option value="">—</option>
                {terms.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Ngày giao dự kiến</Label>
              <Input
                type="date"
                value={expectedDeliveryDate}
                onChange={(e) => setDelivery(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label>Địa chỉ giao</Label>
              <Input
                value={shipToAddress}
                placeholder={customer?.address ?? ""}
                onChange={(e) => setShipTo(e.target.value)}
              />
            </div>
            {!fromQuotation && (
              <div className="flex flex-col gap-1.5">
                <Label>Chiết khấu toàn đơn (%)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={orderDiscountPercent ?? ""}
                  onChange={(e) =>
                    setOrderDiscount(
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                    )
                  }
                />
              </div>
            )}
            {!fromQuotation && (
              <RedeemField
                customerId={customerId}
                value={redeemPoints}
                onChange={setRedeem}
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Hàng hóa</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <LineItemsEditor
              lines={lines}
              onChange={setLines}
              products={products}
              preview={preview.data}
              previewError={preview.error?.message}
              readOnly={fromQuotation}
              showOverDelivery
            />
            <p className="text-xs text-muted-foreground">
              Đơn tạo thẳng không qua duyệt chiết khấu nên không được bán dưới
              giá sàn. Muốn giảm sâu, hãy lập báo giá để trình duyệt.
            </p>
            {!fromQuotation && (
              <div className="ml-auto w-full max-w-sm">
                <PromotionBox
                  info={preview.data}
                  codes={couponCodes}
                  onCodes={setCoupons}
                  onAddGift={(g) =>
                    setLines((ls) => {
                      const i = ls.findIndex(
                        (l) => l.productId === g.productId,
                      );
                      return i < 0
                        ? [...ls, { productId: g.productId, qty: g.qty }]
                        : ls.map((l, j) =>
                            j === i ? { ...l, qty: l.qty + g.qty } : l,
                          );
                    })
                  }
                />
              </div>
            )}
            {!fromQuotation && (
              <TotalsBox
                totals={
                  preview.data
                    ? {
                        ...preview.data,
                        requiredApprovalLevel: undefined,
                        totalDiscountPercent: undefined,
                      }
                    : undefined
                }
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-1.5 p-6">
            <Label>Ghi chú</Label>
            <Textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Hủy
          </Button>
          <Button
            disabled={!payload || !payload.lines.length || creating || updating}
            onClick={() => {
              if (!payload) return;
              if (isEdit) onUpdate({ ...payload, id: initData!.id });
              else onCreate(payload);
            }}
          >
            {(creating || updating) && (
              <Loader2 className="size-4 animate-spin" />
            )}
            Lưu nháp
          </Button>
        </div>
      </div>
    </BaseView>
  );
}

export default function AddOrderPage() {
  return <OrderForm />;
}
