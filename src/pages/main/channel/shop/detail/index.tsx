import { PLATFORM } from "@/common/enums";
import {
  CrmTag,
  Field,
  FormDialog,
  InfoItem,
  NativeSelect,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Link2, Plus, Trash2, UploadCloud } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

const EP = API_ENDPOINTS.MP_SHOP;

export default function ShopDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<{ data: any }>(EP.DETAIL(id));
  const s = res?.data;
  const { data: products } = useGet<any[]>(API_ENDPOINTS.PRODUCT.SELECT_BOX);
  const [map, setMap] = useState<{
    platformSku: string;
    productId: string;
    qtyPerSku: string;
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
  if (isLoading || !s) return <BaseView isLoading />;
  const productIds = [
    ...new Set((s.maps ?? []).map((m: any) => m.productId)),
  ] as string[];
  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              {s.name} <CrmTag items={PLATFORM} code={s.platform} />
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-5">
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
          </CardContent>
        </Card>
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
                setMap({ platformSku: "", productId: "", qtyPerSku: "1" })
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
                  <th>Hàng nội bộ</th>
                  <th className="text-right">Số đơn vị / mã</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {s.maps.map((m: any) => (
                  <tr key={m.id} className="border-t">
                    <td className="py-1.5">{m.platformSku}</td>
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
            <CardTitle className="text-base">Tính số tồn đẩy lên sàn</CardTitle>
            <p className="text-sm text-muted-foreground">
              Nhập tồn khả dụng (lấy từ kho). Tồn ≤ ngưỡng thì đẩy 0 để tránh
              bán quá số (QT-75).
            </p>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {productIds.map((pid) => {
              const p = (products ?? []).find((x: any) => x.value === pid);
              return (
                <div key={pid} className="flex items-center gap-2 text-sm">
                  <span className="flex-1">{p?.label ?? pid}</span>
                  <Input
                    className="h-8 w-28"
                    type="number"
                    placeholder="Tồn"
                    value={avail[pid] ?? ""}
                    onChange={(e) =>
                      setAvail({ ...avail, [pid]: e.target.value })
                    }
                  />
                </div>
              );
            })}
            <Button
              size="sm"
              className="self-start"
              onClick={async () => {
                const r: any = await rootApiService.post(EP.STOCK_PUSH(id), {
                  items: productIds.map((p) => ({
                    productId: p,
                    available: Number(avail[p] || 0),
                  })),
                });
                setPush(r.data);
              }}
            >
              <UploadCloud className="size-3.5" /> Tính
            </Button>
            {push && (
              <div className="rounded-md bg-muted p-3 text-sm">
                {push.map((x) => (
                  <div key={x.platformSku}>
                    {x.platformSku}: tồn {x.available} → đẩy <b>{x.push}</b>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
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
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
