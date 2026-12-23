import { ROUTES } from "@/common/constants";
import { dmy, money, PromptDialog, shortMoney } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import type { OpportunityDto, SalesStageOption } from "@/dto";
import { useSalesStageOptions } from "@/hooks/catalog";
import { opportunityHooks, useOpportunityActions } from "@/hooks/opportunity";
import { useRouter } from "@/routes/hooks";
import { List, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

const R = ROUTES.MAIN.SALES.children.OPPORTUNITY;

/** Bảng kéo thả cơ hội theo giai đoạn (chỉ các giai đoạn mở). Chốt thắng/thua làm ở màn chi tiết. */
export default function OpportunityPipelinePage() {
  const router = useRouter();
  const { data: stages } = useSalesStageOptions();
  const { data, isLoading, refetch } = opportunityHooks.usePagination({
    skip: 0,
    take: 500,
    where: { status: "open" },
  });
  const { changeStage } = useOpportunityActions();
  const [dragId, setDragId] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    opp: OpportunityDto;
    stage: SalesStageOption;
  } | null>(null);

  const openStages = useMemo(
    () =>
      stages
        .filter((s) => s.stageType === "open")
        .sort((a, b) => a.stageOrder - b.stageOrder),
    [stages],
  );
  const byStage = (stageId: string) =>
    data.filter((o) => o.salesStageId === stageId);

  const onDrop = (stage: SalesStageOption) => {
    const opp = data.find((o) => o.id === dragId);
    setDragId(null);
    if (opp && opp.salesStageId !== stage.value) setPending({ opp, stage });
  };

  return (
    <BaseView isLoading={isLoading}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Bảng cơ hội đang mở</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="size-3.5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(R.path)}
          >
            <List className="size-3.5" /> Danh sách
          </Button>
        </div>
      </div>
      <div className="flex h-[calc(100%-3rem)] gap-3 overflow-x-auto pb-2">
        {openStages.map((s) => {
          const items = byStage(s.value);
          const sum = items.reduce((a, o) => a + Number(o.amount), 0);
          const weighted = items.reduce(
            (a, o) => a + Number(o.weightedAmount ?? 0),
            0,
          );
          return (
            <div
              key={s.value}
              className="flex w-72 shrink-0 flex-col rounded-lg border bg-muted/40"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(s)}
            >
              <div className="border-b p-3">
                <div className="flex items-center justify-between font-semibold">
                  <span>{s.name ?? s.label}</span>
                  <span className="text-xs text-muted-foreground">
                    {Number(s.probability)}%
                  </span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {items.length} cơ hội · {shortMoney(sum)} · gia quyền{" "}
                  {shortMoney(weighted)}
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-2">
                {items.map((o) => (
                  <div
                    key={o.id}
                    draggable
                    onDragStart={() => setDragId(o.id)}
                    onClick={() =>
                      router.push(R.children.DETAIL.path.replace(":id", o.id))
                    }
                    className="cursor-grab rounded-md border bg-background p-3 text-sm shadow-xs hover:border-primary"
                  >
                    <div className="font-medium">{o.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {o.customer?.name}
                    </div>
                    <div className="mt-2 flex justify-between text-xs">
                      <span className="font-semibold">{money(o.amount)}</span>
                      <span
                        className={
                          o.closeDateChangeCount > 1
                            ? "text-amber-600"
                            : "text-muted-foreground"
                        }
                      >
                        {dmy(o.expectedCloseDate)}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {o.ownerEmployee?.fullName}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <PromptDialog
        open={Boolean(pending)}
        onOpenChange={(o) => !o && setPending(null)}
        title={`Chuyển sang "${pending?.stage.name ?? pending?.stage.label}"`}
        description={
          pending
            ? `${pending.opp.code} – ${pending.opp.name}. Xác suất sẽ đổi thành ${Number(pending.stage.probability)}%.`
            : ""
        }
        fields={[{ name: "note", label: "Ghi chú", type: "textarea" }]}
        onSubmit={(v) =>
          changeStage.mutate({
            id: pending!.opp.id,
            salesStageId: pending!.stage.value,
            note: v.note,
          })
        }
      />
    </BaseView>
  );
}
