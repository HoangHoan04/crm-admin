import { SLA_STATE } from "@/common/enums";
import type { SlaInfo } from "@/dto";
import { CrmTag } from "./CrmTag";

const fmtMin = (m: number) => {
  const a = Math.abs(m);
  const h = Math.floor(a / 60);
  const mm = a % 60;
  return h ? `${h}g${mm ? ` ${mm}p` : ""}` : `${mm}p`;
};

/** Trạng thái SLA kèm thời gian còn lại/quá hạn (tính theo giờ làm việc). */
export function SlaBadge({ info, label }: { info?: SlaInfo; label?: string }) {
  if (!info) return null;
  const extra =
    info.state === "breached"
      ? ` · quá ${fmtMin(info.remainingMinutes)}`
      : ["ok", "warning", "paused"].includes(info.state)
        ? ` · còn ${fmtMin(info.remainingMinutes)}`
        : "";
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      <CrmTag items={SLA_STATE} code={info.state} />
      <span className="text-xs text-muted-foreground">{extra}</span>
    </span>
  );
}

export function SlaBar({ info, title }: { info?: SlaInfo; title: string }) {
  if (!info) return null;
  const pct = ["met", "missed"].includes(info.state)
    ? 100
    : Math.min(100, Math.max(0, info.usedPercent));
  const color =
    info.state === "breached" || info.state === "missed"
      ? "bg-red-500"
      : info.state === "warning"
        ? "bg-amber-500"
        : info.state === "paused"
          ? "bg-slate-400"
          : "bg-emerald-500";
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{title}</span>
        <SlaBadge info={info} />
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
