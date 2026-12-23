import type { DuplicateMatch } from "@/dto";
import { AlertTriangle } from "lucide-react";

const SOURCE: Record<DuplicateMatch["source"], string> = {
  customer: "Khách hàng",
  contact: "Liên hệ",
  lead: "Tiềm năng",
};
const BY: Record<string, string> = {
  phone: "điện thoại",
  email: "email",
  taxCode: "mã số thuế",
};

/** QT-17: trùng điện thoại/email chỉ cảnh báo; trùng mã số thuế khách hàng thì API chặn. */
export function DuplicateAlert({
  items,
  title = "Có thể trùng với hồ sơ đã có",
}: {
  items?: DuplicateMatch[];
  title?: string;
}) {
  if (!items?.length) return null;
  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
      <div className="mb-1 flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
        <AlertTriangle className="size-4" />
        {title}
      </div>
      <ul className="ml-6 list-disc space-y-0.5">
        {items.map((d) => (
          <li key={`${d.source}-${d.id}`}>
            {SOURCE[d.source]} {d.code ? <b>{d.code}</b> : null} – {d.name}{" "}
            (trùng {d.matchedBy.map((b) => BY[b]).join(", ")})
          </li>
        ))}
      </ul>
    </div>
  );
}
