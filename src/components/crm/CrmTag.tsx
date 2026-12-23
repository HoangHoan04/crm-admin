import type { EnumItem } from "@/common/enums";
import { StatusTag } from "@/components/ui/status-tag";

/** Hiển thị một mã trạng thái theo bảng enum CRM. */
export function CrmTag({
  items,
  code,
}: {
  items: Record<string, EnumItem>;
  code?: string | null;
}) {
  if (!code) return <span className="text-muted-foreground">—</span>;
  const item = items[code];
  return (
    <StatusTag
      severity={item?.severity ?? "secondary"}
      value={item?.name ?? code}
    />
  );
}

export function ActiveTag({ isActive }: { isActive?: boolean }) {
  return (
    <StatusTag
      severity={isActive === false ? "danger" : "success"}
      value={isActive === false ? "Ngừng sử dụng" : "Đang sử dụng"}
    />
  );
}
