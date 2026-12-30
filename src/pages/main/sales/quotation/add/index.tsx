import { ROUTES } from "@/common/constants";
import {
  DraftFromMessage,
  LineItemsEditor,
  RedeemField,
  TotalsBox,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { DocLineInput, QuotationDto, SaveQuotationDto } from "@/dto";
import { customerHooks, useCustomerOptions } from "@/hooks/customer";
import { opportunityHooks } from "@/hooks/opportunity";
import {
  quotationHooks,
  useProductOptions,
  useQuotationPreview,
} from "@/hooks/sales";
import { useDebounced } from "@/hooks/use-debounced";
import { useRouter } from "@/routes/hooks";
import useQuery from "@/routes/hooks/use-query";
import dayjs from "dayjs";
import { Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";

const R = ROUTES.MAIN.SALES.children.QUOTATION;
const selectCls =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm disabled:opacity-70";

export function QuotationForm({ initData }: { initData?: QuotationDto }) {
  const router = useRouter();
  const query = useQuery();
  const { state } = useLocation();
  const isEdit = Boolean(initData?.id);
  const [opportunityId, setOpportunityId] = useState<string | undefined>(
    initData?.opportunityId ?? query.get("opportunityId") ?? undefined,
  );
  const { data: opp } = opportunityHooks.useDetail(opportunityId);
  const [customerId, setCustomerId] = useState<string | undefined>(
    initData?.customerId ?? query.get("customerId") ?? undefined,
  );
  const effectiveCustomer = opp?.customerId ?? customerId;
  const { data: customer } = customerHooks.useDetail(effectiveCustomer);
  const { data: customers } = useCustomerOptions();
  const { data: products } = useProductOptions();
  const [contactId, setContactId] = useState(initData?.contactId ?? "");
  const [validUntil, setValidUntil] = useState(
    initData?.validUntil ?? dayjs().add(15, "day").format("YYYY-MM-DD"),
  );
  const [orderDiscountPercent, setOrderDiscount] = useState<number | undefined>(
    initData ? Number(initData.orderDiscountPercent) : undefined,
  );
  const [redeemPoints, setRedeem] = useState<number | undefined>(
    Number(initData?.redeemPoints) || undefined,
  );
  const [note, setNote] = useState(initData?.note ?? "");
  const [terms, setTerms] = useState(
    initData?.terms ??
      "Giá đã bao gồm vận chuyển nội thành. Bảo hành theo chính sách nhà sản xuất.",
  );
  const [lines, setLines] = useState<DocLineInput[]>(
    initData?.lines?.map((l) => ({
      productId: l.productId,
      description: l.description,
      qty: Number(l.qty),
      listPrice: Number(l.listPrice),
      lineDiscountPercent: Number(l.lineDiscountPercent),
      taxRate: Number(l.taxRate),
    })) ?? [{ productId: "", qty: 1 }],
  );

  const body: SaveQuotationDto | null = useMemo(
    () =>
      effectiveCustomer
        ? {
            opportunityId,
            customerId: effectiveCustomer,
            contactId: contactId || undefined,
            validUntil,
            orderDiscountPercent,
            redeemPoints,
            note: note || undefined,
            terms: terms || undefined,
            lines: lines.filter((l) => l.productId),
          }
        : null,
    [
      effectiveCustomer,
      opportunityId,
      contactId,
      validUntil,
      orderDiscountPercent,
      redeemPoints,
      note,
      terms,
      lines,
    ],
  );
  const preview = useQuotationPreview(useDebounced(body));
  const { onCreate, isLoading: creating } = quotationHooks.useCreate(
    (res: any) =>
      res?.data?.id
        ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
        : router.back(),
  );
  const { onUpdate, isLoading: updating } = quotationHooks.useUpdate(() =>
    router.back(),
  );
  const valid =
    body && body.lines.length > 0 && body.lines.every((l) => l.qty > 0);

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isEdit
                ? `Sửa báo giá ${initData?.code} (lần ${initData?.revision})`
                : "Tạo báo giá"}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>Cơ hội</Label>
              <Input
                value={opp ? `${opp.code} – ${opp.name}` : "Không gắn cơ hội"}
                disabled
              />
              {opportunityId && !isEdit && (
                <button
                  className="text-left text-xs text-muted-foreground underline"
                  onClick={() => setOpportunityId(undefined)}
                >
                  Bỏ gắn cơ hội
                </button>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Khách hàng *</Label>
              <select
                className={selectCls}
                value={effectiveCustomer ?? ""}
                disabled={Boolean(opp) || isEdit}
                onChange={(e) => setCustomerId(e.target.value || undefined)}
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
              <Label>Người nhận</Label>
              <select
                className={selectCls}
                value={contactId}
                onChange={(e) => setContactId(e.target.value)}
              >
                <option value="">—</option>
                {(customer?.contacts ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                    {c.jobTitle ? ` – ${c.jobTitle}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Hiệu lực đến *</Label>
              <Input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Chiết khấu toàn đơn (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={orderDiscountPercent ?? ""}
                onChange={(e) =>
                  setOrderDiscount(
                    e.target.value === "" ? undefined : Number(e.target.value),
                  )
                }
              />
            </div>
            <RedeemField
              customerId={effectiveCustomer}
              value={redeemPoints}
              onChange={setRedeem}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Hàng hóa</CardTitle>
            <DraftFromMessage
              customerId={effectiveCustomer}
              initial={isEdit ? undefined : state?.message}
              onLines={(got, extra) => {
                // Mặt hàng đã có trong báo giá thì thay số lượng, không thêm dòng trùng.
                const add = new Map(got.map((l) => [l.product.id, l.qty]));
                setLines([
                  ...lines
                    .filter((l) => l.productId)
                    .map((l) => {
                      const qty = add.get(l.productId);
                      add.delete(l.productId);
                      return qty ? { ...l, qty } : l;
                    }),
                  ...[...add].map(([productId, qty]) => ({ productId, qty })),
                ]);
                if (extra) setNote([note, extra].filter(Boolean).join("\n"));
              }}
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <LineItemsEditor
              lines={lines}
              onChange={setLines}
              products={products}
              preview={preview.data}
              previewError={preview.error?.message}
            />
            <div className="flex items-start gap-4">
              {preview.isFetching && (
                <Loader2 className="size-4 animate-spin text-muted-foreground" />
              )}
              <TotalsBox totals={preview.data} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>Điều khoản</Label>
              <Textarea
                rows={4}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Ghi chú nội bộ</Label>
              <Textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Hủy
          </Button>
          <Button
            disabled={!valid || creating || updating}
            onClick={() => {
              if (!body) return;
              if (isEdit) onUpdate({ ...body, id: initData!.id });
              else onCreate(body);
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

export default function AddQuotationPage() {
  return <QuotationForm />;
}
