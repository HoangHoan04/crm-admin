import { ROUTES } from "@/common/constants";
import { dmy, money, shortMoney } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSalesStageOptions } from "@/hooks/catalog";
import { leadHooks } from "@/hooks/lead";
import { opportunityHooks, useForecast } from "@/hooks/opportunity";
import { useTicketSummary } from "@/hooks/support";
import { useRouter } from "@/routes/hooks";
import dayjs from "@/lib/dayjs";
import {
  AlarmClock,
  Headset,
  Target,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function HomePage() {
  const router = useRouter();
  const from = dayjs().startOf("month").format("YYYY-MM-DD");
  const to = dayjs().endOf("quarter").format("YYYY-MM-DD");
  const newLeads = leadHooks.usePagination({
    skip: 0,
    take: 1,
    where: { status: "new" },
  });
  const overdue = leadHooks.usePagination({
    skip: 0,
    take: 5,
    where: { overdueFirstContact: true },
  });
  const openOpps = opportunityHooks.usePagination({
    skip: 0,
    take: 500,
    where: { status: "open" },
  });
  const closing = opportunityHooks.usePagination({
    skip: 0,
    take: 5,
    where: {
      status: "open",
      closeFrom: dayjs().format("YYYY-MM-DD"),
      closeTo: dayjs().add(14, "day").format("YYYY-MM-DD"),
    },
  });
  const { data: forecast } = useForecast(from, to);
  const { data: stages } = useSalesStageOptions();
  const { data: support } = useTicketSummary();

  const byStage = stages
    .filter((s) => s.stageType === "open")
    .sort((a, b) => a.stageOrder - b.stageOrder)
    .map((s) => ({
      name: s.name ?? s.label,
      amount: openOpps.data
        .filter((o) => o.salesStageId === s.value)
        .reduce((a, o) => a + Number(o.amount), 0),
    }));

  const tiles = [
    {
      icon: UserPlus,
      label: "Tiềm năng mới",
      value: newLeads.total,
      onClick: () => router.push(ROUTES.MAIN.SALES.children.LEAD.path),
    },
    {
      icon: AlarmClock,
      label: "Quá hạn liên hệ",
      value: overdue.total,
      tone: overdue.total ? "text-red-600" : "",
      onClick: () => router.push(ROUTES.MAIN.SALES.children.LEAD.path),
    },
    {
      icon: Target,
      label: "Cơ hội đang mở",
      value: openOpps.total,
      onClick: () =>
        router.push(
          ROUTES.MAIN.SALES.children.OPPORTUNITY.children.PIPELINE.path,
        ),
    },
    {
      icon: Headset,
      label: "Phiếu đang mở / quá hạn",
      value: support ? `${support.open} / ${support.breached}` : "—",
      tone: support?.breached ? "text-red-600" : "",
      onClick: () => router.push(ROUTES.MAIN.SUPPORT.children.TICKET.path),
    },
    {
      icon: TrendingUp,
      label: "Gia quyền đến hết quý",
      value: shortMoney(forecast?.total.weighted),
      onClick: () => router.push(ROUTES.MAIN.SALES.children.FORECAST.path),
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {tiles.map((t) => (
            <Card
              key={t.label}
              className="cursor-pointer hover:border-primary"
              onClick={t.onClick}
            >
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <t.icon className="size-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">{t.label}</div>
                  <div className={`text-xl font-bold ${t.tone ?? ""}`}>
                    {t.value}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">
                Pipeline theo giai đoạn
              </CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byStage}>
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(v) => shortMoney(v)} width={70} />
                  <Tooltip formatter={(v) => money(Number(v))} />
                  <Bar
                    dataKey="amount"
                    name="Giá trị"
                    fill="#6366f1"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Sắp chốt trong 14 ngày
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {closing.data.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Không có cơ hội nào.
                </p>
              )}
              {closing.data.map((o) => (
                <button
                  key={o.id}
                  className="rounded-md border p-2 text-left text-sm hover:border-primary"
                  onClick={() =>
                    router.push(
                      ROUTES.MAIN.SALES.children.OPPORTUNITY.children.DETAIL.path.replace(
                        ":id",
                        o.id,
                      ),
                    )
                  }
                >
                  <div className="font-medium">{o.name}</div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{o.customer?.name}</span>
                    <span>
                      {money(o.amount)} · {dmy(o.expectedCloseDate)}
                    </span>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
        {overdue.data.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-red-600">
                Tiềm năng quá hạn liên hệ lần đầu
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {overdue.data.map((l) => (
                <button
                  key={l.id}
                  className="flex justify-between rounded-md border p-2 text-left text-sm hover:border-primary"
                  onClick={() =>
                    router.push(
                      ROUTES.MAIN.SALES.children.LEAD.children.DETAIL.path.replace(
                        ":id",
                        l.id,
                      ),
                    )
                  }
                >
                  <span>
                    {l.code} – {l.fullName}{" "}
                    {l.companyName ? `(${l.companyName})` : ""}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {l.ownerEmployee?.fullName ?? "chưa giao"}
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </BaseView>
  );
}
