import { dmyhm } from "@/components/crm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CatalogDto } from "@/dto";
import { useGet } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";

/** Tồn bán được theo kho, bản sao từ Kho vận. Chưa nối thì không hiện. */
export function ProductStock({ row }: { row: CatalogDto }) {
  const { data } = useGet<{ data: { enabled: boolean; warehouses: any[] } }>(
    `${API_ENDPOINTS.PRODUCT.ROOT}/${row.id}/stock`,
  );
  if (!data?.data.enabled) return null;
  const rows = data.data.warehouses;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Tồn bán được theo kho</CardTitle>
      </CardHeader>
      <CardContent className="text-sm">
        {rows.map((w) => (
          <div
            key={w.warehouseCode}
            className="flex justify-between border-b py-1.5 last:border-0"
          >
            <span>
              {w.warehouseCode} · {w.warehouseName}
              <span className="block text-xs text-muted-foreground">
                Cập nhật {dmyhm(w.updatedDate)}
              </span>
            </span>
            <b>{w.available.toLocaleString("vi-VN")}</b>
          </div>
        ))}
        {!rows.length && (
          <span className="text-muted-foreground">
            Kho vận chưa báo tồn của hàng này.
          </span>
        )}
      </CardContent>
    </Card>
  );
}
