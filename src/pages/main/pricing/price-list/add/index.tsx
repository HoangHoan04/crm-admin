import { ROUTES } from "@/common/constants";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PriceListDto, PriceListItemDto } from "@/dto";
import { useCustomerGroupOptions } from "@/hooks/catalog";
import { useCustomerOptions } from "@/hooks/customer";
import { priceListHooks, useProductOptions } from "@/hooks/sales";
import { useRouter } from "@/routes/hooks";
import dayjs from "dayjs";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const R = ROUTES.MAIN.PRICING.children.PRICE_LIST;
const sel =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm";

export function PriceListForm({ initData }: { initData?: PriceListDto }) {
  const router = useRouter();
  const isEdit = Boolean(initData?.id);
  const { data: products } = useProductOptions();
  const { data: groups } = useCustomerGroupOptions();
  const { data: customers } = useCustomerOptions();
  const [code, setCode] = useState(initData?.code ?? "");
  const [name, setName] = useState(initData?.name ?? "");
  const [validFrom, setFrom] = useState(
    initData?.validFrom ?? dayjs().format("YYYY-MM-DD"),
  );
  const [validTo, setTo] = useState(initData?.validTo ?? "");
  const [scope, setScope] = useState<"all" | "group" | "customer">(
    initData?.customerId
      ? "customer"
      : initData?.customerGroupId
        ? "group"
        : "all",
  );
  const [scopeId, setScopeId] = useState(
    initData?.customerId ?? initData?.customerGroupId ?? "",
  );
  const [items, setItems] = useState<PriceListItemDto[]>(
    initData?.items?.map((i) => ({
      productId: i.productId,
      minQty: Number(i.minQty),
      unitPrice: Number(i.unitPrice),
      floorPrice: i.floorPrice == null ? "" : Number(i.floorPrice),
    })) ?? [{ productId: "", minQty: 1, unitPrice: "", floorPrice: "" }],
  );
  const { onCreate, isLoading: c } = priceListHooks.useCreate((res: any) =>
    res?.data?.id
      ? router.replace(R.children.DETAIL.path.replace(":id", res.data.id))
      : router.back(),
  );
  const { onUpdate, isLoading: u } = priceListHooks.useUpdate(() =>
    router.back(),
  );
  const setItem = (i: number, patch: Partial<PriceListItemDto>) =>
    setItems((arr) =>
      arr.map((x, idx) => (idx === i ? { ...x, ...patch } : x)),
    );

  const save = () => {
    const body = {
      code: code || undefined,
      name,
      validFrom,
      validTo: validTo || undefined,
      customerGroupId: scope === "group" ? scopeId || undefined : undefined,
      customerId: scope === "customer" ? scopeId || undefined : undefined,
      items: items
        .filter((i) => i.productId && i.unitPrice !== "")
        .map((i) => ({
          productId: i.productId,
          minQty: Number(i.minQty || 1),
          unitPrice: Number(i.unitPrice),
          floorPrice:
            i.floorPrice === "" || i.floorPrice == null
              ? undefined
              : Number(i.floorPrice),
        })),
    };
    if (isEdit) onUpdate({ ...body, id: initData!.id });
    else onCreate(body);
  };

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {isEdit ? `Sửa bảng giá ${initData?.code}` : "Thêm bảng giá"}
            </CardTitle>
            {isEdit && initData?.status === "approved" && (
              <p className="text-sm text-amber-600">
                Bảng giá đang dùng. Lưu thay đổi sẽ đưa về nháp và cần duyệt
                lại.
              </p>
            )}
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>Mã</Label>
              <Input
                value={code}
                disabled={isEdit}
                placeholder="Bỏ trống để tự sinh"
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label>Tên *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Từ ngày *</Label>
              <Input
                type="date"
                value={validFrom}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Đến ngày</Label>
              <Input
                type="date"
                value={validTo ?? ""}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Áp dụng cho</Label>
              <select
                className={sel}
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as any);
                  setScopeId("");
                }}
              >
                <option value="all">Tất cả khách</option>
                <option value="group">Một loại khách</option>
                <option value="customer">Một khách hàng</option>
              </select>
            </div>
            {scope !== "all" && (
              <div className="flex flex-col gap-1.5 md:col-span-3">
                <Label>{scope === "group" ? "Loại khách" : "Khách hàng"}</Label>
                <select
                  className={sel}
                  value={scopeId}
                  onChange={(e) => setScopeId(e.target.value)}
                >
                  <option value="">— Chọn —</option>
                  {(scope === "group" ? groups : customers).map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Giá từng hàng</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[700px] text-sm">
                <thead className="bg-muted text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="px-2 py-2">Hàng hóa</th>
                    <th className="px-2 py-2 text-right">Từ SL</th>
                    <th className="px-2 py-2 text-right">Đơn giá</th>
                    <th className="px-2 py-2 text-right">Giá sàn</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={i} className="border-t">
                      <td className="px-2 py-1.5">
                        <select
                          className={sel}
                          value={it.productId}
                          onChange={(e) =>
                            setItem(i, { productId: e.target.value })
                          }
                        >
                          <option value="">— Chọn hàng —</option>
                          {products.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="w-28 px-2 py-1.5">
                        <Input
                          type="number"
                          className="text-right"
                          value={it.minQty ?? 1}
                          onChange={(e) =>
                            setItem(i, { minQty: e.target.value })
                          }
                        />
                      </td>
                      <td className="w-40 px-2 py-1.5">
                        <Input
                          type="number"
                          className="text-right"
                          value={it.unitPrice}
                          onChange={(e) =>
                            setItem(i, { unitPrice: e.target.value })
                          }
                        />
                      </td>
                      <td className="w-40 px-2 py-1.5">
                        <Input
                          type="number"
                          className="text-right"
                          value={it.floorPrice ?? ""}
                          placeholder="Không"
                          onChange={(e) =>
                            setItem(i, { floorPrice: e.target.value })
                          }
                        />
                      </td>
                      <td className="px-2 py-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setItems((a) => a.filter((_, idx) => idx !== i))
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setItems((a) => [
                    ...a,
                    { productId: "", minQty: 1, unitPrice: "", floorPrice: "" },
                  ])
                }
              >
                <Plus className="size-3.5" /> Thêm dòng
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Cùng một hàng có thể có nhiều bậc giá theo số lượng tối thiểu. Bán
              dưới giá sàn phải Giám đốc duyệt.
            </p>
          </CardContent>
        </Card>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Hủy
          </Button>
          <Button disabled={!name || !validFrom || c || u} onClick={save}>
            Lưu
          </Button>
        </div>
      </div>
    </BaseView>
  );
}

export default function AddPriceListPage() {
  return <PriceListForm />;
}
