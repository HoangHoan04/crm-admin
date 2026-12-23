import { ROUTES } from "@/common/constants";
import { PRICE_LIST_STATUS } from "@/common/enums";
import { CrmTag, dmy, dmyhm, InfoItem, money } from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { priceListHooks, useApprovePriceList } from "@/hooks/sales";
import { ArrowLeft, Check, Edit, History, Info, Trash2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

const R = ROUTES.MAIN.PRICING.children.PRICE_LIST;

export default function DetailPriceListPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: pl, isLoading } = priceListHooks.useDetail(id);
  const approve = useApprovePriceList();
  const { onRemove } = priceListHooks.useRemove(() => navigate(R.path));
  if (isLoading) return <BaseView isLoading />;
  if (!pl)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy bảng giá
        </div>
      </BaseView>
    );
  const tabs = [
    {
      key: "info",
      title: "Thông tin",
      icon: <Info className="size-3.5" />,
      content: (
        <div className="flex flex-col gap-6 p-6">
          <Card>
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold">{pl.name}</h2>
                <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                  {pl.code}
                </span>
                <CrmTag items={PRICE_LIST_STATUS} code={pl.status} />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(R.children.EDIT.path.replace(":id", pl.id))
                  }
                >
                  <Edit className="size-3.5" /> Sửa
                </Button>
                {pl.status === "draft" && (
                  <Button size="sm" onClick={() => approve.mutate(pl.id)}>
                    <Check className="size-3.5" /> Duyệt
                  </Button>
                )}
                {pl.status !== "approved" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(pl.id)}
                  >
                    <Trash2 className="size-3.5" /> Xóa
                  </Button>
                )}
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
          <Card>
            <CardContent className="grid grid-cols-2 gap-5 p-6 md:grid-cols-4">
              <InfoItem
                label="Áp dụng cho"
                value={
                  pl.customer?.name ??
                  (pl.customerGroup
                    ? `Loại khách: ${pl.customerGroup.name}`
                    : "Tất cả khách")
                }
              />
              <InfoItem label="Từ ngày" value={dmy(pl.validFrom)} />
              <InfoItem
                label="Đến ngày"
                value={pl.validTo ? dmy(pl.validTo) : "Không thời hạn"}
              />
              <InfoItem label="Duyệt lúc" value={dmyhm(pl.approvedAt)} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full text-sm">
                <thead className="bg-muted text-left text-xs text-muted-foreground">
                  <tr>
                    {[
                      "Mã",
                      "Hàng hóa",
                      "ĐVT",
                      "Từ SL",
                      "Đơn giá",
                      "Giá sàn",
                    ].map((h) => (
                      <th key={h} className="px-4 py-2">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(pl.items ?? []).map((i) => (
                    <tr key={i.id} className="border-t">
                      <td className="px-4 py-2">{i.product?.code}</td>
                      <td className="px-4 py-2">{i.product?.name}</td>
                      <td className="px-4 py-2">{i.uomCode}</td>
                      <td className="px-4 py-2 text-right">
                        {Number(i.minQty).toLocaleString("vi-VN")}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {money(i.unitPrice)}
                      </td>
                      <td className="px-4 py-2 text-right">
                        {i.floorPrice == null ? "—" : money(i.floorPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType="PriceListEntity"
          entityId={pl.id}
          title={`Lịch sử: ${pl.code}`}
        />
      ),
    },
  ];
  return <BaseView tabs={tabs} />;
}
