import { ROUTES } from "@/common/constants";
import { PLATFORM, opts } from "@/common/enums";
import { CrmTag, Field, FormDialog, NativeSelect } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import { useRouter } from "@/routes/hooks";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Plus } from "lucide-react";
import { useState } from "react";

const EP = API_ENDPOINTS.MP_SHOP;
const R = ROUTES.MAIN.CHANNEL.children.MARKETPLACE_SHOP;

export default function ShopListPage() {
  const router = useRouter();
  const { data, isLoading } = useGet<{ data: any[] }>(EP.ROOT);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({
    platform: "shopee",
    shopCode: "",
    name: "",
    stockSyncPercent: "90",
    stockThreshold: "3",
    settlementDays: "14",
    warehouseCode: "",
  });
  const act = useAct(
    [[EP.ROOT]],
    (r) =>
      r?.data?.id &&
      router.push(R.children.DETAIL.path.replace(":id", r.data.id)),
  );
  return (
    <BaseView isLoading={isLoading}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Gian hàng trên sàn</CardTitle>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> Thêm gian hàng
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(data?.data ?? []).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() =>
                router.push(R.children.DETAIL.path.replace(":id", s.id))
              }
              className="rounded-lg border p-4 text-left hover:border-primary"
            >
              <div className="flex items-center justify-between">
                <b>{s.name}</b> <CrmTag items={PLATFORM} code={s.platform} />
              </div>
              <div className="text-sm text-muted-foreground">
                Mã gian hàng {s.shopCode}
              </div>
              <div className="mt-2 text-sm">
                {s.orderCount} đơn{" "}
                {s.needsMappingCount > 0 && (
                  <b className="text-amber-600">
                    · {s.needsMappingCount} đơn chờ ghép mã
                  </b>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                Đẩy {Number(s.stockSyncPercent)}% tồn, ngưỡng{" "}
                {Number(s.stockThreshold)} · sàn trả tiền sau {s.settlementDays}{" "}
                ngày
              </div>
            </button>
          ))}
          {!data?.data?.length && (
            <p className="text-sm text-muted-foreground">Chưa có gian hàng.</p>
          )}
        </CardContent>
      </Card>
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        title="Thêm gian hàng"
        description="Hệ thống tạo một khách chung cho gian hàng; đơn không có thông tin khách sẽ gắn vào khách này (QT-77)."
        disabled={!f.shopCode.trim() || !f.name.trim()}
        onSubmit={() =>
          act.mutate({
            method: "post",
            url: EP.ROOT,
            body: {
              platform: f.platform,
              shopCode: f.shopCode,
              name: f.name,
              stockSyncPercent: Number(f.stockSyncPercent),
              stockThreshold: Number(f.stockThreshold),
              settlementDays: Number(f.settlementDays),
              warehouseCode: f.warehouseCode.trim() || undefined,
            },
          })
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="Sàn">
            <NativeSelect
              value={f.platform}
              onChange={(v) => setF({ ...f, platform: v || "shopee" })}
              options={opts(PLATFORM)}
              placeholder="Shopee"
            />
          </Field>
          <Field label="Mã gian hàng trên sàn" required>
            <Input
              value={f.shopCode}
              onChange={(e) => setF({ ...f, shopCode: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Tên" required>
          <Input
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="% tồn đẩy lên sàn">
            <Input
              type="number"
              value={f.stockSyncPercent}
              onChange={(e) => setF({ ...f, stockSyncPercent: e.target.value })}
            />
          </Field>
          <Field label="Ngưỡng đẩy 0">
            <Input
              type="number"
              value={f.stockThreshold}
              onChange={(e) => setF({ ...f, stockThreshold: e.target.value })}
            />
          </Field>
          <Field label="Ngày sàn trả tiền">
            <Input
              type="number"
              value={f.settlementDays}
              onChange={(e) => setF({ ...f, settlementDays: e.target.value })}
            />
          </Field>
        </div>
        <Field
          label="Mã kho trên sàn"
          hint="Bắt buộc với Tiki khi đẩy tồn (mã số). Sàn khác để trống thì dùng kho mặc định."
        >
          <Input
            value={f.warehouseCode}
            onChange={(e) => setF({ ...f, warehouseCode: e.target.value })}
          />
        </Field>
      </FormDialog>
    </BaseView>
  );
}
