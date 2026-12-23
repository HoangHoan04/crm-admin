import BaseView from "@/components/layout/BaseView";

export default function PlaceholderPage({
  title = "Tính năng đang phát triển",
  description = "Màn hình này chờ API P2 / wave A3. Menu giữ để không gãy điều hướng.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <BaseView>
      <div className="flex h-full min-h-80 flex-col items-center justify-center gap-2 text-center">
        <h1 className="text-lg font-semibold">{title}</h1>
        <p className="max-w-lg text-sm text-muted-foreground">{description}</p>
      </div>
    </BaseView>
  );
}
