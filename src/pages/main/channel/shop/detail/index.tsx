import { PLATFORM } from "@/common/enums";
import {
  CrmTag,
  Field,
  FormDialog,
  InfoItem,
  NativeSelect,
  PromptDialog,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useToast } from "@/store/toastStore";
import { Link2, Pencil, Plus, Trash2, UploadCloud } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import ConnectionCard from "./ConnectionCard";

const EP = API_ENDPOINTS.MP_SHOP;

export default function ShopDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<{ data: any }>(EP.DETAIL(id));
  const s = res?.data;
  const { data: conn } = useGet<{ data: any }>(EP.CONNECTION(id));
  const { data: products } = useGet<any[]>(API_ENDPOINTS.PRODUCT.SELECT_BOX);
  const [map, setMap] = useState<{
    platformSku: string;
    productId: string;
    qtyPerSku: string;
    platformItemId: string;
    platformModelId: string;
  } | null>(null);
  const [released, setReleased] = useState<number | null>(null);
  const act = useAct(
    [[EP.DETAIL(id)], [EP.ROOT], [API_ENDPOINTS.MP_ORDER.PAGINATION]],
    (r) =>
      r?.data?.ordersReleased !== undefined &&
      setReleased(r.data.ordersReleased),
  );
  const [avail, setAvail] = useState<Record<string, string>>({});
  const [push, setPush] = useState<any[] | null>(null);
  const [edit, setEdit] = useState(false);
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();
  if (isLoading || !s) return <BaseView isLoading />;
  const productIds = [
    ...new Set((s.maps ?? []).map((m: any) => m.productId)),
  ] as string[];
  // Ô trống nghĩa là không biết tồn, không phải hết hàng, nên không gửi.
  const filled = productIds.filter((p) => (avail[p] ?? "").trim() !== "");
  const fromWms = conn?.data?.wmsEnabled;
  const stock = async (url: string, wms = false) => {
    setBusy(true);
    try {
      const r: any = await rootApiService.post(
        url,
        wms
          ? {}
          : {
              items: filled.map((p) => ({
                productId: p,
                available: Number(avail[p]),
              })),
            },
        undefined,
        170_000,
      );
      if (wms) return setPush(r.data);
      const sent = new Set(filled);
      const skus = new Set(
        s.maps
          .filter((m: any) => sent.has(m.productId))
          .map((m: any) => m.platformSku),
      );
      setPush(r.data.filter((x: any) => skus.has(x.platformSku)));
    } catch (e: any) {
      showToast({ type: "error", title: "Lỗi", message: e?.message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              {s.name} <CrmTag items={PLATFORM} code={s.platform} />
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setEdit(true)}>
              <Pencil className="size-3.5" /> Sửa
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-6">
            <InfoItem label="Mã gian hàng" value={s.shopCode} />
            <InfoItem label="Khách chung" value={s.defaultCustomer?.name} />
            <InfoItem
              label="% tồn đẩy lên sàn"
              value={`${Number(s.stockSyncPercent)}%`}
            />
            <InfoItem label="Ngưỡng đẩy 0" value={Number(s.stockThreshold)} />
            <InfoItem
              label="Sàn trả tiền sau"
              value={`${s.settlementDays} ngày`}
            />
            <InfoItem label="Mã kho trên sàn" value={s.warehouseCode} />
          </CardContent>
        </Card>
        <ConnectionCard shopId={id} />
        {s.unmapped?.length > 0 && (
          <Card className="border-amber-300">
            <CardHeader>
              <CardTitle className="text-base">
                Mã hàng chưa ghép ({s.unmapped.length})
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Đơn có mã chưa ghép nằm trong hàng chờ, không tự bỏ qua (QT-72).
                Ghép xong đơn được giải phóng.
              </p>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {s.unmapped.map((u: any) => (
                <div
                  key={u.platformSku}
                  className="flex items-center justify-between rounded-md border p-2 text-sm"
                >
                  <span>
                    <b>{u.platformSku}</b> · {u.itemName} · {u.orders} đơn chờ
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      setMap({
                        platformSku: u.platformSku,
                        productId: "",
                        qtyPerSku: "1",
                        platformItemId: "",
                        platformModelId: "",
                      })
                    }
                  >
                    <Link2 className="size-3.5" /> Ghép mã
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
        {released !== null && (
          <div className="rounded-md border p-3 text-sm">
            Đã ghép mã; {released} đơn được giải phóng khỏi hàng chờ.
          </div>
        )}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              Mã đã ghép ({s.maps.length})
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setMap({
                  platformSku: "",
                  productId: "",
                  qtyPerSku: "1",
                  platformItemId: "",
                  platformModelId: "",
                })
              }
            >
              <Plus className="size-3.5" /> Ghép mã mới
            </Button>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1">Mã trên sàn</th>
                  <th>Mã sản phẩm / phân loại</th>
                  <th>Hàng nội bộ</th>
                  <th className="text-right">Số đơn vị / mã</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {s.maps.map((m: any) => (
                  <tr key={m.id} className="border-t">
                    <td className="py-1.5">{m.platformSku}</td>
                    <td className="text-muted-foreground">
                      {[m.platformItemId, m.platformModelId]
                        .filter(Boolean)
                        .join(" / ") || "—"}
                    </td>
                    <td>
                      {m.product?.code} - {m.product?.name}
                    </td>
                    <td className="text-right">{Number(m.qtyPerSku)}</td>
                    <td className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        onClick={() =>
                          act.mutate({
                            method: "delete",
                            url: EP.MAP(id, m.id),
                          })
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Đẩy tồn lên sàn</CardTitle>
            <p className="text-sm text-muted-foreground">
              {fromWms
                ? "Số tồn bán được lấy từ Kho vận."
                : "Nhập tồn khả dụng (lấy từ kho). Mặt hàng để trống thì giữ nguyên số trên sàn."}{" "}
              Tồn ≤ ngưỡng thì đẩy 0 để tránh bán quá số (QT-75).
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {productIds.map((pid) => {
              const p = (products ?? []).find((x: any) => x.value === pid);
              return (
                <div key={pid} className="flex items-center gap-2 text-sm">
                  <span className="flex-1">{p?.label ?? pid}</span>
                  {fromWms ? (
                    <b>{p?.available?.toLocaleString("vi-VN") ?? "Chưa có"}</b>
                  ) : (
                    <Input
                      className="h-8 w-28"
                      type="number"
                      placeholder="Tồn"
                      value={avail[pid] ?? ""}
                      onChange={(e) =>
                        setAvail({ ...avail, [pid]: e.target.value })
                      }
                    />
                  )}
                </div>
              );
            })}
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={!(fromWms ? productIds : filled).length || busy}
                onClick={() => stock(EP.STOCK_PUSH(id), fromWms)}
              >
                Tính thử
              </Button>
              <Button
                size="sm"
                disabled={!(fromWms ? productIds : filled).length || busy}
                onClick={() => stock(EP.STOCK_SEND(id), fromWms)}
              >
                <UploadCloud className="size-3.5" />
                {busy ? "Đang chạy…" : "Đẩy lên sàn"}
              </Button>
            </div>
            {push && (
              <div className="rounded-md bg-muted p-3 text-sm">
                {push.map((x) => (
                  <div key={x.platformSku}>
                    {x.platformSku}: <b>{x.push}</b>
                    {x.ok === undefined ? (
                      ` (tồn ${x.available}, chưa đẩy)`
                    ) : x.ok ? (
                      <span className="text-green-700"> đã đẩy</span>
                    ) : (
                      <span className="text-red-600"> lỗi: {x.error}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <PromptDialog
        open={edit}
        onOpenChange={setEdit}
        title="Sửa gian hàng"
        submitText="Lưu"
        fields={[
          {
            name: "name",
            label: "Tên",
            type: "text",
            required: true,
            defaultValue: s.name,
          },
          {
            name: "stockSyncPercent",
            label: "% tồn đẩy lên sàn",
            type: "number",
            required: true,
            defaultValue: Number(s.stockSyncPercent),
          },
          {
            name: "stockThreshold",
            label: "Ngưỡng đẩy 0",
            type: "number",
            required: true,
            defaultValue: Number(s.stockThreshold),
          },
          {
            name: "settlementDays",
            label: "Ngày sàn trả tiền",
            type: "number",
            required: true,
            defaultValue: s.settlementDays,
          },
          {
            name: "warehouseCode",
            label: "Mã kho trên sàn",
            type: "text",
            defaultValue: s.warehouseCode ?? "",
            hint: "Bắt buộc với Tiki khi đẩy tồn (mã số).",
          },
        ]}
        onSubmit={(v) =>
          act.mutate({
            method: "patch",
            url: EP.DETAIL(id),
            body: {
              ...v,
              warehouseCode: v.warehouseCode ?? "",
              platform: s.platform,
              shopCode: s.shopCode,
            },
          })
        }
      />
      <FormDialog
        open={!!map}
        onOpenChange={(o) => !o && setMap(null)}
        title="Ghép mã hàng của sàn"
        disabled={!map?.platformSku.trim() || !map?.productId}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.MAPS(id),
            body: {
              platformSku: map!.platformSku,
              productId: map!.productId,
              qtyPerSku: Number(map!.qtyPerSku || 1),
              platformItemId: map!.platformItemId.trim() || undefined,
              platformModelId: map!.platformModelId.trim() || undefined,
            },
          })
        }
      >
        {map && (
          <>
            <Field label="Mã trên sàn" required>
              <Input
                value={map.platformSku}
                onChange={(e) =>
                  setMap({ ...map, platformSku: e.target.value })
                }
              />
            </Field>
            <Field label="Hàng nội bộ" required>
              <NativeSelect
                value={map.productId}
                onChange={(v) => setMap({ ...map, productId: v })}
                options={(products ?? []).map((p: any) => ({
                  label: p.label,
                  value: p.value,
                }))}
              />
            </Field>
            <Field
              label="Số đơn vị nội bộ trong một mã"
              hint="VD combo 3 hộp thì nhập 3"
            >
              <Input
                type="number"
                value={map.qtyPerSku}
                onChange={(e) => setMap({ ...map, qtyPerSku: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Mã sản phẩm trên sàn"
                hint="Để trống thì lấy từ đơn đã kéo về"
              >
                <Input
                  value={map.platformItemId}
                  onChange={(e) =>
                    setMap({ ...map, platformItemId: e.target.value })
                  }
                />
              </Field>
              <Field
                label="Mã phân loại trên sàn"
                hint="Hàng có màu, cỡ mới cần"
              >
                <Input
                  value={map.platformModelId}
                  onChange={(e) =>
                    setMap({ ...map, platformModelId: e.target.value })
                  }
                />
              </Field>
            </div>
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
