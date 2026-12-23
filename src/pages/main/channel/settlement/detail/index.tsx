import { MATCH_STATUS } from "@/common/enums";
import { CrmTag, dmy, InfoItem, money } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGet } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { useParams } from "react-router-dom";

export default function SettlementDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<{ data: any }>(
    API_ENDPOINTS.MP_SETTLEMENT.DETAIL(id),
  );
  const s = res?.data;
  if (isLoading || !s) return <BaseView isLoading />;
  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Kỳ {s.settlementNo} · {s.shop?.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <InfoItem
              label="Từ – đến"
              value={`${dmy(s.periodFrom)} – ${dmy(s.periodTo)}`}
            />
            <InfoItem label="Giá trị bán" value={money(s.totalSale)} />
            <InfoItem label="Tổng phí" value={money(s.totalFee)} />
            <InfoItem label="Sàn trả" value={money(s.totalNet)} />
            <InfoItem
              label="Dòng lệch"
              value={
                <span
                  className={
                    s.mismatchCount ? "font-semibold text-red-600" : ""
                  }
                >
                  {s.mismatchCount}
                </span>
              }
            />
            <p className="col-span-full text-xs text-muted-foreground">
              Doanh thu ghi theo giá trị bán; phí sàn là chi phí, không trừ
              thẳng vào doanh thu.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1">Mã đơn</th>
                  <th className="text-right">Giá trị bán</th>
                  <th className="text-right">Phí sàn</th>
                  <th className="text-right">Phí vận chuyển</th>
                  <th className="text-right">Phí khác</th>
                  <th className="text-right">Tiền nhận</th>
                  <th className="pl-3">Kết quả</th>
                </tr>
              </thead>
              <tbody>
                {s.lines.map((l: any) => (
                  <tr key={l.id} className="border-t">
                    <td className="py-1.5">{l.platformOrderNo}</td>
                    <td className="text-right">{money(l.saleAmount)}</td>
                    <td className="text-right">{money(l.platformFee)}</td>
                    <td className="text-right">{money(l.shippingFee)}</td>
                    <td className="text-right">{money(l.otherFee)}</td>
                    <td className="text-right">{money(l.netAmount)}</td>
                    <td className="pl-3">
                      <CrmTag items={MATCH_STATUS} code={l.matchStatus} />{" "}
                      {l.note && (
                        <span className="text-xs text-muted-foreground">
                          {l.note}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </BaseView>
  );
}
