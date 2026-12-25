import { CALL_DIRECTION, CALL_PRESENCE, CALL_STATUS } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  NativeSelect,
  QuickFilters,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useUser } from "@/store/authStore";
import { useQuery } from "@tanstack/react-query";
import { Phone, PhoneIncoming, Search } from "lucide-react";
import { useState } from "react";
import { CALLS, LookupResult, OutcomeDialog, useDial } from "./_shared";

export default function CallDeskPage() {
  const user = useUser() as any;
  const { data: me } = useGet<any>(`${CALLS}/me`);
  const agent = me?.data?.agent;
  const act = useAct([
    [`${CALLS}/me`],
    [`${CALLS}/live`],
    [`${CALLS}/pagination`],
  ]);
  const live = useQuery<any>({
    queryKey: [`${CALLS}/live`],
    queryFn: () => rootApiService.get(`${CALLS}/live`),
    refetchInterval: 3000,
  });
  const recent = usePaged<any>(`${CALLS}/pagination`, {
    skip: 0,
    take: 15,
    where: { agentEmployeeId: user?.employeeId ?? undefined },
  });
  const [phone, setPhone] = useState("");
  const [asked, setAsked] = useState("");
  const { data: found } = useGet<any>(
    asked ? `${CALLS}/lookup?phone=${encodeURIComponent(asked)}` : null,
  );
  const [done, setDone] = useState<any>(null);
  const [listId, setListId] = useState("");
  const { data: lists } = useGet<any>(`${API}/call-lists`);
  const openLists = (lists?.data ?? []).filter((l: any) => l.status === "open");
  const list = openLists.find((l: any) => l.id === listId) ?? openLists[0];
  const items = usePaged<any>(
    `${API}/call-lists/${list?.id}/items/pagination`,
    { skip: 0, take: 20, where: { status: "pending", mine: true } },
    !!list,
  );
  const dial = useDial((c) => setDone({ ...c, direction: "outbound" }));
  const calls: any[] = live.data?.data ?? [];
  return (
    <BaseView>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
        {agent ? (
          <>
            <span>
              Máy lẻ <b>{agent.extension}</b>
            </span>
            <QuickFilters
              items={Object.values(CALL_PRESENCE).map(
                (p) => [p.code, p.name] as [string, string],
              )}
              value={agent.presence}
              onChange={(presence) =>
                act.mutate({
                  method: "put",
                  url: `${CALLS}/presence`,
                  body: { presence },
                })
              }
            />
          </>
        ) : (
          <span className="text-muted-foreground">
            Tài khoản chưa có máy lẻ. Vẫn tra số và ghi cuộc gọi bằng tay được.
          </span>
        )}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cuộc đang diễn ra</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {!calls.length && (
              <p className="text-sm text-muted-foreground">
                Chưa có cuộc nào. Khi có người gọi đến, hồ sơ khách tự hiện ở
                đây.
              </p>
            )}
            {calls.map((c) => (
              <div
                key={c.id}
                className="flex flex-col gap-2 rounded-md border p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-lg font-bold">
                    <PhoneIncoming className="size-4" /> {c.phone}
                  </span>
                  <CrmTag items={CALL_STATUS} code={c.status} />
                </div>
                {c.direction === "inbound" && me?.data?.recordingNotice && (
                  <p className="rounded bg-muted p-2 text-xs">
                    Đọc trước cho khách: “{me.data.recordingNotice}”
                  </p>
                )}
                <LookupResult
                  lookup={c.lookup}
                  pickedId={c.subjectId}
                  onPick={(m) =>
                    act.mutate({
                      method: "put",
                      url: `${CALLS}/${c.id}/attach`,
                      body: {
                        subjectType: m.subjectType,
                        subjectId: m.subjectId,
                      },
                    })
                  }
                />
                <Button size="sm" onClick={() => setDone(c)}>
                  Ghi kết quả
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tra số điện thoại</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setAsked(phone.trim());
              }}
            >
              <Input
                placeholder="Số đang gọi đến"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Button type="submit" variant="outline">
                <Search className="size-4" /> Tra
              </Button>
              <Button
                type="button"
                disabled={!phone.trim()}
                onClick={async () => {
                  const r: any = await act.mutate({
                    method: "post",
                    url: `${CALLS}/inbound`,
                    body: { phone: phone.trim() },
                  });
                  setAsked(phone.trim());
                  setDone({
                    ...r.data,
                    phone: phone.trim(),
                    direction: "inbound",
                    lookup: r.data,
                  });
                }}
              >
                Ghi cuộc đến
              </Button>
            </form>
            <LookupResult lookup={found?.data ?? found} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Cần gọi của tôi</CardTitle>
            <NativeSelect
              value={list?.id}
              onChange={setListId}
              placeholder="Danh sách"
              options={openLists.map((l: any) => ({
                value: l.id,
                label: `${l.name} (${l.pending})`,
              }))}
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {list?.script && (
              <p className="whitespace-pre-line rounded bg-muted p-2 text-xs">
                {list.script}
              </p>
            )}
            {items.data.map((i) => (
              <div
                key={i.id}
                className="flex items-center justify-between gap-2 border-t pt-2"
              >
                <span>
                  <b>{i.displayName}</b> · {i.phone}
                  {i.nextAttemptAt && (
                    <span className="text-muted-foreground">
                      {" "}
                      · hẹn {dmyhm(i.nextAttemptAt)}
                    </span>
                  )}
                </span>
                <Button
                  size="sm"
                  onClick={() =>
                    dial.mutate({
                      method: "post",
                      url: `${CALLS}/dial`,
                      body: {
                        subjectType: i.subjectType,
                        subjectId: i.subjectId,
                        purpose: list.purpose,
                        callListItemId: i.id,
                      },
                    })
                  }
                >
                  <Phone className="size-3.5" /> Gọi
                </Button>
              </div>
            ))}
            {!items.data.length && (
              <p className="text-muted-foreground">Không còn ai cần gọi.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Cuộc gần đây</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {recent.data.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-2"
              >
                <span>
                  {dmyhm(c.startedAt)} · {CALL_DIRECTION[c.direction]?.name} ·{" "}
                  <b>{c.subjectName || c.phone}</b>
                </span>
                {c.outcome ? (
                  <CrmTag items={CALL_STATUS} code={c.status} />
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDone(c)}
                  >
                    Ghi kết quả
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      {done && (
        <OutcomeDialog
          key={done.id}
          call={done}
          onClose={() => setDone(null)}
        />
      )}
    </BaseView>
  );
}
