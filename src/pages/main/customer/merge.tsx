import { MERGE_STATUS } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  Field,
  FormDialog,
  PagedTable,
  QuickFilters,
  SubjectPicker,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import type { TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAct, usePaged } from "@/hooks/_api";
import { Eye, GitMerge } from "lucide-react";
import { useState } from "react";

const EP = `${API}/customer-merges`;
type Pick = { id: string; name: string } | null;

/** Hộp thoại đề nghị gộp; mở từ màn này hoặc từ chi tiết khách. */
export function MergeRequestDialog({
  open,
  onClose,
  target,
}: {
  open: boolean;
  onClose: () => void;
  target?: Pick;
}) {
  const [keep, setKeep] = useState<Pick>(null);
  const [drop, setDrop] = useState<Pick>(null);
  const [reason, setReason] = useState("");
  const act = useAct([[`${EP}/pagination`]]);
  const k = target ?? keep;
  return (
    <FormDialog
      open={open}
      onOpenChange={(o) => !o && onClose()}
      title="Đề nghị gộp hồ sơ"
      description="Đơn hàng, hóa đơn, phiếu, hoạt động của hồ sơ bỏ đi sẽ chuyển sang hồ sơ giữ lại. Người khác phải duyệt, và hồ sơ gốc được lưu lại."
      submitText="Gửi duyệt"
      disabled={!k || !drop || k.id === drop.id || !reason.trim()}
      onSubmit={async () => {
        await act.mutate({
          method: "post",
          url: EP,
          body: {
            targetCustomerId: k!.id,
            sourceCustomerId: drop!.id,
            reason,
          },
        });
        setKeep(null);
        setDrop(null);
        setReason("");
      }}
    >
      <Field label="Hồ sơ giữ lại" required>
        {target ? (
          <div className="rounded-md border px-3 py-2 text-sm font-medium">
            {target.name}
          </div>
        ) : (
          <SubjectPicker type="customer" value={keep} onChange={setKeep} />
        )}
      </Field>
      <Field
        label="Hồ sơ bỏ đi"
        required
        hint={k && drop && k.id === drop.id ? "Phải khác hồ sơ giữ lại" : ""}
      >
        <SubjectPicker type="customer" value={drop} onChange={setDrop} />
      </Field>
      <Field label="Vì sao là một khách" required>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
      </Field>
    </FormDialog>
  );
}

const ROWS: [string, string][] = [
  ["code", "Mã"],
  ["name", "Tên"],
  ["taxCode", "Mã số thuế"],
  ["phone", "Điện thoại"],
  ["email", "Email"],
];

export default function CustomerMergePage() {
  const [page, setPage] = useState({ skip: 0, take: 20 });
  const [status, setStatus] = useState("pending");
  const q = usePaged<any>(`${EP}/pagination`, {
    ...page,
    where: { status: status || undefined },
  });
  const act = useAct([[`${EP}/pagination`]]);
  const [open, setOpen] = useState(false);
  const [v, setV] = useState<any>(null);
  const [note, setNote] = useState("");
  const decide = async (approve: boolean) => {
    await act.mutate({
      method: "put",
      url: `${EP}/${v.id}/decide`,
      body: { approve, note: note || undefined },
    });
    setV(null);
  };
  const columns: TableColumn<any>[] = [
    {
      field: "target",
      header: "Giữ lại",
      width: 230,
      body: (r) => `${r.target?.code ?? ""} · ${r.target?.name ?? ""}`,
    },
    {
      field: "source",
      header: "Bỏ đi",
      width: 230,
      body: (r) => `${r.source?.code ?? ""} · ${r.source?.name ?? ""}`,
    },
    { field: "reason", header: "Lý do", width: 220 },
    { field: "requestedByName", header: "Người đề nghị", width: 150 },
    {
      field: "createdDate",
      header: "Lúc",
      width: 140,
      body: (r) => dmyhm(r.createdDate),
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 120,
      body: (r) => <CrmTag items={MERGE_STATUS} code={r.status} />,
    },
  ];
  return (
    <BaseView>
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        emptyText="Không có đề nghị"
        actions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "So sánh",
            severity: "info",
            onClick: (r) => {
              setNote("");
              setV(r);
            },
          },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={() => setOpen(true)}>
              <GitMerge className="size-3.5" /> Đề nghị gộp
            </Button>
            <QuickFilters
              items={[
                ["pending", "Chờ duyệt"],
                ["approved", "Đã gộp"],
                ["rejected", "Từ chối"],
                ["", "Tất cả"],
              ]}
              value={status}
              onChange={(s) => {
                setStatus(s);
                setPage({ ...page, skip: 0 });
              }}
            />
          </div>
        }
      />
      <MergeRequestDialog open={open} onClose={() => setOpen(false)} />
      <FormDialog
        open={!!v}
        onOpenChange={(o) => !o && setV(null)}
        title="So sánh hai hồ sơ"
        wide
      >
        {v && (
          <>
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1" />
                  <th>Giữ lại</th>
                  <th>Bỏ đi</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([k, label]) => {
                  const same = v.target?.[k] && v.target?.[k] === v.source?.[k];
                  return (
                    <tr
                      key={k}
                      className={`border-t ${same ? "font-semibold" : ""}`}
                    >
                      <td className="py-1.5 text-muted-foreground">{label}</td>
                      <td>{v.target?.[k] || "—"}</td>
                      <td>{v.source?.[k] || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="text-sm">
              Lý do: {v.reason} ({v.requestedByName})
            </p>
            {v.status === "pending" ? (
              <>
                <Textarea
                  placeholder="Ghi chú khi duyệt hoặc từ chối"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => void decide(false).catch(() => {})}
                  >
                    Từ chối
                  </Button>
                  <Button onClick={() => void decide(true).catch(() => {})}>
                    Duyệt và gộp
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {MERGE_STATUS[v.status]?.name} bởi {v.decidedByName} lúc{" "}
                {dmyhm(v.decidedAt)}
                {v.decisionNote ? `: ${v.decisionNote}` : ""}
              </p>
            )}
          </>
        )}
      </FormDialog>
    </BaseView>
  );
}
