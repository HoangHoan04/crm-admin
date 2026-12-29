import { ActiveTag, dmyhm, InfoItem } from "@/components/crm";
import ActionLog from "@/components/layout/ActionLog";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Edit, History, Info } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import type { CatalogConfig } from "./types";

export default function CatalogDetailPage({
  config,
}: {
  config: CatalogConfig;
}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = config.hooks.useDetail(id);

  if (isLoading) return <BaseView isLoading />;
  if (!data)
    return (
      <BaseView>
        <div className="p-12 text-center text-muted-foreground">
          Không tìm thấy {config.noun}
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
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold">{data.name}</h2>
                  <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold">
                    {data.code}
                  </span>
                </div>
                <div className="mt-1">
                  <ActiveTag isActive={data.isActive} />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(
                      config.routes.children.EDIT.path.replace(":id", data.id),
                    )
                  }
                >
                  <Edit className="size-3.5" /> Chỉnh sửa
                </Button>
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
            <CardContent className="grid grid-cols-1 gap-5 p-6 md:grid-cols-3">
              <InfoItem label="Mã" value={data.code} />
              <InfoItem label="Tên" value={data.name} />
              {(config.extraInfo?.(data) ?? []).map((i) => (
                <InfoItem key={i.label} label={i.label} value={i.value} />
              ))}
              <InfoItem label="Ngày tạo" value={dmyhm(data.createdDate)} />
              <InfoItem label="Cập nhật" value={dmyhm(data.updatedDate)} />
              <InfoItem
                label="Mô tả"
                value={data.description || "—"}
                className="md:col-span-3"
              />
            </CardContent>
          </Card>
          {config.DetailExtra && <config.DetailExtra row={data} />}
        </div>
      ),
    },
    {
      key: "logs",
      title: "Lịch sử thao tác",
      icon: <History className="size-3.5" />,
      content: (
        <ActionLog
          entityType={config.entityType}
          entityId={data.id}
          title={`Lịch sử: ${data.name}`}
        />
      ),
    },
  ];
  return <BaseView tabs={tabs} />;
}
