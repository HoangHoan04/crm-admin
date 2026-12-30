import {
  COMMISSION_ENTRY_STATUS,
  COMMISSION_PERIOD_STATUS,
} from "@/common/enums";
import {
  API,
  CrmTag,
  dmy,
  dmyhm,
  downloadFile,
  Field,
  FormDialog,
  money,
  PromptDialog,
  StatTiles,
  thisMonth,
  today,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAct, useGet } from "@/hooks/_api";
import rootApiService from "@/services/api.service";
import { useUser } from "@/store/authStore";
import {
  Check,
  Download,
  Lock,
  MessageSquareWarning,
  Plus,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

const EP = `${API}/commissions`;

function PolicyDialog({ onClose }: { onClose: () => void }) {
  const [f, setF] = useState({
    name: "",
    ratePercent: "3",
    effectiveFrom: today(),
  });
  const act = useAct([[`${EP}/policies`]]);
  return (
    <FormDialog
      open
      onOpenChange={onClose}
      title="Chính sách hoa hồng mới"
      description="Chính sách cũ kết thúc trước ngày áp dụng một ngày. Đơn đã xác nhận giữ chính sách tại ngày xác nhận."
      disabled={!f.name}
      onSubmit={() =>
        act.mutate({
          method: "post",
          url: `${EP}/policies`,
          body: { ...f, ratePercent: Number(f.ratePercent) },
        })
      }
    >
      <Field label="Tên" required>
        <Input
          value={f.name}
          onChange={(e) => setF({ ...f, name: e.target.value })}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tỷ lệ (% tiền thu trước thuế)">
          <Input
            type="number"
            value={f.ratePercent}
            onChange={(e) => setF({ ...f, ratePercent: e.target.value })}
          />
        </Field>
        <Field label="Áp dụng từ">
          <Input
            type="date"
            value={f.effectiveFrom}
            onChange={(e) => setF({ ...f, effectiveFrom: e.target.value })}
          />
        </Field>
      </div>
    </FormDialog>
  );
}

export default function CommissionPage() {
  const user = useUser();
  const [period, setPeriod] = useState(thisMonth());
  const url = `${EP}/period/${period}`;
  const { data, isLoading } = useGet<any>(url);
  const p = data?.data;
  const { data: pol } = useGet<any>(`${EP}/policies`);
  const [policy, setPolicy] = useState(false);
  const [dispute, setDispute] = useState(false);
  const act = useAct([[url], [`${EP}/periods`]]);
  const mine = (p?.lines ?? []).filter(
    (l: any) => l.employeeId === user?.employeeId,
  );
  const columns: TableColumn<any>[] = [
    { field: "orderCode", header: "Đơn", width: 130 },
    {
      field: "employeeName",
      header: "Nhân viên",
      width: 160,
      body: (r) =>
        r.employeeName ??
        p?.byEmployee?.find((e: any) => e.employeeId === r.employeeId)?.name,
    },
    {
      field: "allocatedDate",
      header: "Ngày thu",
      width: 110,
      body: (r) => dmy(r.allocatedDate),
    },
    {
      field: "baseAmount",
      header: "Tiền thu trước thuế",
      width: 160,
      body: (r) => money(r.baseAmount),
    },
    {
      field: "ratePercent",
      header: "Tỷ lệ",
      width: 80,
      body: (r) => `${Number(r.ratePercent)}%`,
    },
    {
      field: "sharePercent",
      header: "Phần chia",
      width: 90,
      body: (r) => `${Number(r.sharePercent)}%`,
    },
    {
      field: "amount",
      header: "Hoa hồng",
      width: 130,
      body: (r) => <b>{money(r.amount)}</b>,
    },
    {
      field: "status",
      header: "Xác nhận",
      width: 130,
      body: (r) =>
        r.status ? (
          <CrmTag items={COMMISSION_ENTRY_STATUS} code={r.status} />
        ) : (
          "—"
        ),
    },
    { field: "disputeNote", header: "Khiếu nại", width: 200 },
  ];
  const [missing, setMissing] = useState({
    period: "",
    codes: [] as string[],
  });
  const toHrm = useAct([[`${EP}/period/${period}`]], (r) =>
    setMissing({ period, codes: r?.data?.unmatched ?? [] }),
  );
  const exportFile = async () => {
    const r: any = await rootApiService.get(`${EP}/export/${period}`);
    const d = r?.data ?? r;
    downloadFile(d);
  };
  return (
    <BaseView>
      <StatTiles
        items={[
          {
            label: "Trạng thái kỳ",
            value: p
              ? p.preview
                ? "Đang tạm tính"
                : COMMISSION_PERIOD_STATUS[p.status]?.name
              : "—",
          },
          { label: "Tổng hoa hồng", value: money(p?.total) },
          ...(p?.byEmployee ?? [])
            .slice(0, 2)
            .map((e: any) => ({ label: e.name, value: money(e.amount) })),
        ]}
      />
      <TableCustom<any>
        data={p?.lines ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có khoản thu nào trong kỳ"
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="month"
                className="h-8 w-40"
                value={period}
                onChange={(e) => setPeriod(e.target.value || thisMonth())}
              />
              {p?.status === "open" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    confirm(
                      `Khóa kỳ ${period}? Sau khi khóa không sửa được; khoản thu phát sinh sau sẽ vào kỳ kế tiếp.`,
                    ) &&
                    act.mutate({
                      method: "put",
                      url: `${EP}/lock`,
                      body: { period },
                    })
                  }
                >
                  <Lock className="size-3.5" /> Khóa kỳ
                </Button>
              )}
              {p?.status === "locked" && mine.length > 0 && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      act.mutate({
                        method: "put",
                        url: `${EP}/confirm`,
                        body: { period },
                      })
                    }
                  >
                    <Check className="size-3.5" /> Tôi xác nhận
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDispute(true)}
                  >
                    <MessageSquareWarning className="size-3.5" /> Khiếu nại
                  </Button>
                </>
              )}
              {p?.status === "locked" && (
                <Button
                  size="sm"
                  onClick={() =>
                    act.mutate({
                      method: "put",
                      url: `${EP}/approve`,
                      body: { period },
                    })
                  }
                >
                  <ShieldCheck className="size-3.5" /> Duyệt kỳ
                </Button>
              )}
              {["approved", "exported"].includes(p?.status) && (
                <Button size="sm" variant="outline" onClick={exportFile}>
                  <Download className="size-3.5" /> Tệp chuyển lương
                </Button>
              )}
              {["approved", "exported"].includes(p?.status) && p.hrmReady && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={toHrm.isLoading}
                  onClick={() =>
                    toHrm
                      .mutate({
                        method: "post",
                        url: `${EP}/send-hrm/${period}`,
                        timeout: 40_000,
                      })
                      .catch(() => {})
                  }
                >
                  <Send className="size-3.5" />{" "}
                  {p.hrmSentAt ? "Gửi lại sang HRM" : "Gửi sang HRM"}
                </Button>
              )}
              <span className="text-xs text-muted-foreground">
                {p?.lockedByName
                  ? `Khóa bởi ${p.lockedByName} ${dmyhm(p.lockedAt)}`
                  : ""}
                {p?.approvedByName ? ` · Duyệt bởi ${p.approvedByName}` : ""}
                {p?.hrmSentAt ? ` · Gửi HRM ${dmyhm(p.hrmSentAt)}` : ""}
              </span>
            </div>
          ),
        }}
      />
      {missing.period === period && missing.codes.length > 0 && (
        <p className="mt-3 rounded-md border border-amber-400 p-3 text-sm">
          HRM không tìm thấy nhân viên: <b>{missing.codes.join(", ")}</b>. Kiểm
          tra mã nhân viên hoặc email ở hai bên rồi gửi lại.
        </p>
      )}
      <div className="mt-4 rounded-md border p-3 text-sm">
        <div className="mb-2 flex items-center justify-between">
          <b>Chính sách hoa hồng</b>
          <Button size="sm" variant="outline" onClick={() => setPolicy(true)}>
            <Plus className="size-3.5" /> Chính sách mới
          </Button>
        </div>
        {(pol?.data ?? []).map((x: any) => (
          <div key={x.id} className="border-b py-1 last:border-0">
            {x.name} · <b>{Number(x.ratePercent)}%</b> · từ{" "}
            {dmy(x.effectiveFrom)}
            {x.effectiveTo ? ` đến ${dmy(x.effectiveTo)}` : " (đang áp dụng)"}
          </div>
        ))}
        <div className="mt-2 text-xs text-muted-foreground">
          Hoa hồng tính trên tiền thu trước thuế, tại ngày thu, chia theo tỷ lệ
          đặt trên đơn. Người duyệt không được duyệt phần của chính mình.
        </div>
      </div>
      {policy && <PolicyDialog onClose={() => setPolicy(false)} />}
      {dispute && (
        <PromptDialog
          open
          onOpenChange={setDispute}
          title={`Khiếu nại hoa hồng kỳ ${period}`}
          fields={[
            {
              name: "note",
              label: "Nội dung",
              type: "textarea",
              required: true,
            },
          ]}
          onSubmit={(v) =>
            act.mutate({
              method: "put",
              url: `${EP}/dispute/${period}`,
              body: v,
            })
          }
        />
      )}
    </BaseView>
  );
}
