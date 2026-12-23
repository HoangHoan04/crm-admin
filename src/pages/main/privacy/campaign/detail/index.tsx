import {
  BLOCK_REASON,
  CAMPAIGN_STATUS,
  MEMBER_STATUS,
  MSG_CHANNEL,
} from "@/common/enums";
import {
  CrmTag,
  dmy,
  dmyhm,
  Field,
  FormDialog,
  InfoItem,
  money,
  NativeSelect,
  PagedTable,
  StatTiles,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Ban, CheckCircle2, Send, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";

const EP = API_ENDPOINTS.CAMPAIGN;

export default function CampaignDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const { data: res, isLoading } = useGet<any>(EP.DETAIL(id));
  const c = res?.data;
  const [page, setPage] = useState({ skip: 0, take: 50 });
  const [status, setStatus] = useState("");
  const members = usePaged<any>(EP.MEMBER_PAGINATION(id), {
    ...page,
    where: { status: status || undefined },
  });
  const inv = [[EP.DETAIL(id)], [EP.MEMBER_PAGINATION(id)], [EP.PAGINATION]];
  const [result, setResult] = useState<any>(null);
  const act = useAct(inv);
  const run = useAct(inv, (r) => setResult(r?.data));
  const [add, setAdd] = useState(false);
  const [groupId, setGroupId] = useState("");
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [kw, setKw] = useState("");
  const [onlyConsented, setOnlyConsented] = useState(true);
  const { data: groups } = useGet<any[]>(
    API_ENDPOINTS.CUSTOMER_GROUP.SELECT_BOX,
  );
  const { data: customers } = useGet<any[]>(
    `${API_ENDPOINTS.CUSTOMER.SELECT_BOX}${kw ? `?keyword=${encodeURIComponent(kw)}` : ""}`,
    add,
  );
  const [addResult, setAddResult] = useState<any>(null);
  const addAct = useAct(inv, (r) => setAddResult(r?.data));
  if (isLoading || !c) return <BaseView isLoading />;
  const closed = ["completed", "cancelled"].includes(c.status);

  const columns: TableColumn<any>[] = [
    { field: "displayName", header: "Người nhận", width: 260 },
    {
      field: "status",
      header: "Trạng thái",
      width: 140,
      body: (r) => <CrmTag items={MEMBER_STATUS} code={r.status} />,
    },
    {
      field: "blockReason",
      header: "Lý do",
      width: 220,
      body: (r) =>
        r.blockReason ? (
          <CrmTag items={BLOCK_REASON} code={r.blockReason} />
        ) : (
          "—"
        ),
    },
    {
      field: "sentAt",
      header: "Gửi lúc",
      width: 150,
      body: (r) => dmyhm(r.sentAt),
    },
  ];

  return (
    <BaseView>
      <div className="flex flex-col gap-4 pb-6">
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              {c.name}{" "}
              <span className="text-sm text-muted-foreground">{c.code}</span>{" "}
              <CrmTag items={CAMPAIGN_STATUS} code={c.status} />
            </CardTitle>
            {!closed && (
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setAddResult(null);
                    setPicked({});
                    setAdd(true);
                  }}
                >
                  <UserPlus className="size-3.5" /> Thêm người nhận
                </Button>
                {Number(c.budget) > 0 && !c.approvedAt && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      act.mutate({
                        method: "put",
                        url: EP.ACTION(id, "approve"),
                      })
                    }
                  >
                    <CheckCircle2 className="size-3.5" /> Duyệt ngân sách
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const v = prompt(
                      "Chi phí thực tế lũy kế (đồng)",
                      String(Number(c.actualCost ?? 0)),
                    );
                    if (v !== null && v !== "" && !Number.isNaN(Number(v)))
                      act.mutate({
                        method: "put",
                        url: EP.ACTION(id, "cost"),
                        body: { actualCost: Number(v) },
                      });
                  }}
                >
                  Ghi chi phí
                </Button>
                <Button
                  size="sm"
                  disabled={
                    !c.stats.pending ||
                    run.isLoading ||
                    (Number(c.budget) > 0 && !c.approvedAt)
                  }
                  onClick={() =>
                    run.mutate({ method: "put", url: EP.ACTION(id, "run") })
                  }
                >
                  <Send className="size-3.5" /> Gửi cho {c.stats.pending} người
                  đang chờ
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: EP.ACTION(id, "complete"),
                    })
                  }
                >
                  <CheckCircle2 className="size-3.5" /> Kết thúc
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    act.mutate({ method: "put", url: EP.ACTION(id, "cancel") })
                  }
                >
                  <Ban className="size-3.5" /> Hủy
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <InfoItem label="Kênh" value={MSG_CHANNEL[c.channel]?.name} />
            <InfoItem label="Kết thúc" value={dmy(c.endDate)} />
            <InfoItem label="Ngân sách" value={money(c.budget)} />
            <InfoItem label="Chi phí thực" value={money(c.actualCost)} />
            <InfoItem
              label="Duyệt ngân sách"
              value={
                c.approvedAt
                  ? `${c.approvedByName} · ${dmy(c.approvedAt)}`
                  : Number(c.budget) > 0
                    ? "Chưa duyệt — chưa được gửi"
                    : "Không cần"
              }
            />
            <InfoItem label="Mục tiêu" value={c.objective ?? "—"} />
            <InfoItem label="Phụ trách" value={c.ownerEmployee?.fullName} />
            <div className="col-span-full rounded-md bg-muted p-3 text-sm whitespace-pre-wrap">
              {c.messageBody}
            </div>
          </CardContent>
        </Card>
        {result && (
          <Card className="border-primary/40">
            <CardContent className="pt-4 text-sm">
              Lần gửi vừa rồi: <b>{result.sent}</b> đã gửi,{" "}
              <b>{result.waiting}</b> chờ lượt sau (ngoài giờ hoặc đủ số tin 24
              giờ)
              {Object.entries(result.blocked as Record<string, number>).map(
                ([k, n]) =>
                  `, ${n} chặn vì ${BLOCK_REASON[k]?.name.toLowerCase() ?? k}`,
              )}
              .
            </CardContent>
          </Card>
        )}
        {addResult && (
          <div className="rounded-md border border-primary/40 bg-background p-3 text-sm">
            Đã thêm {addResult.added}.{" "}
            {Object.entries(addResult.skipped as Record<string, number>)
              .map(
                ([k, n]) =>
                  `${n} bỏ qua (${{ revoked: "đã rút đồng ý", no_consent: "chưa đồng ý", duplicate: "đã có", not_found: "không tìm thấy" }[k] ?? k})`,
              )
              .join(", ")}
          </div>
        )}
        <StatTiles
          items={[
            ["", "Tổng", c.stats.total],
            ["pending", "Chờ gửi", c.stats.pending],
            ["sent", "Đã gửi", c.stats.sent],
            ["blocked", "Bị chặn", c.stats.blocked],
          ].map(([k, l, v]) => ({
            label: l as string,
            value: v,
            active: status === k,
            onClick: () => {
              setStatus(k as string);
              setPage({ skip: 0, take: 50 });
            },
          }))}
        />
        <PagedTable
          data={members.data}
          total={members.total}
          loading={members.isLoading}
          columns={columns}
          page={page}
          onPage={setPage}
          actions={
            closed
              ? []
              : [
                  {
                    key: "d",
                    icon: <Trash2 className="size-3.5" />,
                    tooltip: "Bỏ khỏi chiến dịch",
                    severity: "danger",
                    visible: (r: any) => r.status === "pending",
                    onClick: (r: any) =>
                      act.mutate({
                        method: "delete",
                        url: `${EP.MEMBERS(id)}/${r.id}`,
                      }),
                  } as any,
                ]
          }
        />
      </div>
      <FormDialog
        open={add}
        onOpenChange={setAdd}
        title="Thêm người nhận"
        description="Người đã rút đồng ý kênh này sẽ không được thêm (QT-10)."
        submitText="Thêm"
        disabled={!groupId && !Object.keys(picked).length}
        onSubmit={() =>
          addAct.mutate({
            method: "post",
            url: EP.MEMBERS(id),
            body: {
              subjectType: "customer",
              customerGroupId: groupId || undefined,
              subjectIds: Object.keys(picked),
              onlyConsented,
            },
          })
        }
      >
        <Field label="Cả một loại khách">
          <NativeSelect
            value={groupId}
            onChange={setGroupId}
            options={(groups ?? []).map((g: any) => ({
              label: g.label ?? g.name,
              value: g.value ?? g.id,
            }))}
            placeholder="Không chọn"
          />
        </Field>
        <Field
          label={`Hoặc chọn từng khách (${Object.keys(picked).length} đã chọn)`}
        >
          <Input
            placeholder="Tìm khách"
            value={kw}
            onChange={(e) => setKw(e.target.value)}
          />
          <div className="max-h-56 overflow-y-auto rounded-md border">
            {(customers ?? []).slice(0, 50).map((c: any) => (
              <label
                key={c.value}
                className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted"
              >
                <input
                  type="checkbox"
                  checked={!!picked[c.value]}
                  onChange={(e) =>
                    setPicked((p) => {
                      const n = { ...p };
                      if (e.target.checked) n[c.value] = c.label;
                      else delete n[c.value];
                      return n;
                    })
                  }
                />
                {c.label}
              </label>
            ))}
          </div>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={onlyConsented}
            onChange={(e) => setOnlyConsented(e.target.checked)}
          />{" "}
          Chỉ thêm người đã đồng ý nhận qua kênh này
        </label>
      </FormDialog>
    </BaseView>
  );
}
