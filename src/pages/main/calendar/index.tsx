import { ACTIVITY_TYPE, opts } from "@/common/enums";
import { API, dmyhm } from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAct, useGet } from "@/hooks/_api";
import { CalendarCheck, Loader2, Unplug } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

const EP = `${API}/my-calendar`;
const NAME: Record<string, string> = {
  google: "Google Calendar",
  outlook: "Outlook",
};

/** Nhân viên nối lịch Google hoặc Outlook của mình (K-08). */
export default function CalendarPage() {
  const { data } = useGet<any>(EP);
  const [params, setParams] = useSearchParams();
  const act = useAct([[EP]]);
  const [denied, setDenied] = useState(false);
  const sent = useRef(false);

  // Google, Outlook đưa người dùng về đây kèm mã; mã chỉ dùng được một lần.
  useEffect(() => {
    const code = params.get("code");
    const state = params.get("state");
    if (sent.current || (!code && !params.get("error"))) return;
    sent.current = true;
    if (code && state)
      void act
        .mutate({
          method: "post",
          url: `${EP}/exchange`,
          body: { code, state },
        })
        .catch(() => undefined);
    else setDenied(true);
    setParams({}, { replace: true });
  }, [params, setParams, act]);

  const connect = (provider: string) =>
    void act
      .mutate({ method: "post", url: `${EP}/connect`, body: { provider } })
      .then((r: any) => window.location.assign(r.data.url))
      .catch(() => undefined);

  const d = data?.data;
  if (!d) return <BaseView>{null}</BaseView>;
  const a = d.account;
  const toggle = (code: string) => {
    const next = a.activityTypes.includes(code)
      ? a.activityTypes.filter((x: string) => x !== code)
      : [...a.activityTypes, code];
    if (next.length)
      void act
        .mutate({ method: "put", url: EP, body: { activityTypes: next } })
        .catch(() => undefined);
  };

  return (
    <BaseView>
      <div className="flex max-w-2xl flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Hẹn của bạn trong CRM được đưa sang lịch cá nhân. Bạn dời giờ trên
          lịch thì CRM đổi theo trong vài phút. Xóa sự kiện trên lịch không xóa
          việc trong CRM.
        </p>
        {denied && (
          <p role="alert" className="text-sm text-red-600">
            Bạn chưa cho phép CRM ghi vào lịch, nên lịch chưa được nối.
          </p>
        )}
        {a && a.status !== "leaving" ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarCheck className="size-4" /> {NAME[a.provider]}:{" "}
                {a.email}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              {a.status === "expired" ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-red-600">
                    Lịch đã mất kết nối, việc mới không sang lịch nữa.
                  </span>
                  <Button size="sm" onClick={() => connect(a.provider)}>
                    Nối lại
                  </Button>
                </div>
              ) : (
                <p>
                  {a.lastSyncAt
                    ? `Đồng bộ lần cuối ${dmyhm(a.lastSyncAt)}.`
                    : "Đang đồng bộ lần đầu."}
                  {a.lastError && (
                    <span className="block text-amber-700 dark:text-amber-400">
                      {a.lastError}
                    </span>
                  )}
                </p>
              )}
              <fieldset className="flex flex-wrap gap-4">
                <legend className="mb-2 font-medium">Đưa sang lịch</legend>
                {opts(ACTIVITY_TYPE).map((t: any) => (
                  <label key={t.value} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={a.activityTypes.includes(t.value)}
                      disabled={act.isLoading}
                      onChange={() => toggle(t.value)}
                    />
                    {t.label}
                  </label>
                ))}
              </fieldset>
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (
                      confirm(
                        "Ngắt lịch? Các hẹn sắp tới do CRM tạo sẽ được gỡ khỏi lịch của bạn.",
                      )
                    )
                      void act
                        .mutate({ method: "delete", url: EP })
                        .catch(() => undefined);
                  }}
                >
                  <Unplug className="size-3.5" /> Ngắt lịch
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : a ? (
          <p className="text-sm">Đang gỡ các hẹn khỏi lịch cũ, chờ ít phút.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {Object.keys(NAME).map((p) => (
              <div key={p} className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  disabled={d.missing[p].length > 0 || act.isLoading}
                  onClick={() => connect(p)}
                >
                  {act.isLoading && <Loader2 className="size-4 animate-spin" />}
                  Nối {NAME[p]}
                </Button>
                {d.missing[p].length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    Máy chủ chưa đặt {d.missing[p].join(", ")}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </BaseView>
  );
}
