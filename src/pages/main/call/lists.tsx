import { CALL_OUTCOME, CALL_PURPOSE, opts } from "@/common/enums";
import {
  API,
  CrmTag,
  dmyhm,
  EmployeeSelect,
  Field,
  FormDialog,
  NativeSelect,
  PagedTable,
  RemoteSelect,
} from "@/components/crm";
import BaseView from "@/components/layout/BaseView";
import TableCustom, { type TableColumn } from "@/components/layout/TableCustom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import { Textarea } from "@/components/ui/textarea";
import { useAct, useGet, usePaged } from "@/hooks/_api";
import { API_ENDPOINTS } from "@/services/endpoint";
import { Eye, Lock, Plus, UserPlus } from "lucide-react";
import { useState } from "react";

const EP = `${API}/call-lists`;
const BLOCK: Record<string, string> = {
  no_consent: "Chưa đồng ý nghe gọi",
  revoked: "Đã rút đồng ý",
  do_not_contact: "Trong danh sách không quảng cáo",
  open_complaint: "Đang có khiếu nại chưa xử lý",
  no_address: "Không có số điện thoại",
  duplicate: "Đã có trong danh sách",
};
const ITEM_STATUS: Record<string, string> = {
  pending: "Chờ gọi",
  done: "Xong",
  blocked: "Bị chặn",
};

function Items({ list, onClose }: { list: any; onClose: () => void }) {
  const [page, setPage] = useState({ skip: 0, take: 10 });
  const [status, setStatus] = useState("");
  const q = usePaged<any>(`${EP}/${list.id}/items/pagination`, {
    ...page,
    where: { status: status || undefined },
  });
  const columns: TableColumn<any>[] = [
    { field: "displayName", header: "Người cần gọi", width: 200 },
    { field: "phone", header: "Số", width: 130 },
    {
      field: "assignee",
      header: "Người gọi",
      width: 150,
      body: (r) => r.assignee?.fullName ?? "Ai cũng gọi được",
    },
    { field: "attempts", header: "Đã gọi", width: 80 },
    {
      field: "lastOutcome",
      header: "Kết quả cuối",
      width: 120,
      body: (r) => <CrmTag items={CALL_OUTCOME} code={r.lastOutcome} />,
    },
    {
      field: "status",
      header: "Trạng thái",
      width: 180,
      body: (r) =>
        r.status === "blocked"
          ? (BLOCK[r.blockReason] ?? "Bị chặn")
          : (ITEM_STATUS[r.status] ?? r.status) +
            (r.nextAttemptAt && r.status === "pending"
              ? `, hẹn ${dmyhm(r.nextAttemptAt)}`
              : ""),
    },
  ];
  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`${list.code} · ${list.name}`}
      wide
    >
      <PagedTable
        data={q.data}
        total={q.total}
        loading={q.isLoading}
        columns={columns}
        page={page}
        onPage={setPage}
        toolbar={
          <NativeSelect
            value={status}
            onChange={setStatus}
            placeholder="Mọi trạng thái"
            options={Object.entries(ITEM_STATUS).map(([value, label]) => ({
              value,
              label,
            }))}
          />
        }
      />
    </FormDialog>
  );
}

/** Danh sách gọi ra; gọi bán hàng chỉ nhận người đã đồng ý. */
export default function CallListPage() {
  const { data, isLoading } = useGet<any>(EP);
  const [skipped, setSkipped] = useState<any>(null);
  const act = useAct([[EP]], (r) => r?.data?.skipped && setSkipped(r.data));
  const [f, setF] = useState<any>(null);
  const [add, setAdd] = useState<any>(null);
  const [view, setView] = useState<any>(null);
  const columns: TableColumn<any>[] = [
    { field: "code", header: "Mã", width: 130 },
    { field: "name", header: "Danh sách", width: 260 },
    {
      field: "purpose",
      header: "Mục đích",
      width: 120,
      body: (r) => <CrmTag items={CALL_PURPOSE} code={r.purpose} />,
    },
    { field: "total", header: "Tổng", width: 80 },
    { field: "pending", header: "Chờ gọi", width: 90 },
    { field: "done", header: "Xong", width: 80 },
    { field: "blocked", header: "Bị chặn", width: 90 },
    {
      field: "status",
      header: "Trạng thái",
      width: 110,
      body: (r) => (
        <StatusTag
          severity={r.status === "open" ? "success" : "secondary"}
          value={r.status === "open" ? "Đang gọi" : "Đã đóng"}
        />
      ),
    },
  ];
  return (
    <BaseView>
      <TableCustom<any>
        data={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        stripedRows
        showGridlines
        scrollable
        emptyText="Chưa có danh sách gọi"
        rowActions={[
          {
            key: "v",
            icon: <Eye className="size-3.5" />,
            tooltip: "Xem người cần gọi",
            severity: "info",
            onClick: setView,
          },
          {
            key: "a",
            icon: <UserPlus className="size-3.5" />,
            tooltip: "Thêm người",
            severity: "success",
            visible: (r) => r.status === "open",
            onClick: (r) =>
              setAdd({
                list: r,
                subjectType: "customer",
                customerGroupId: "",
                leadScoreMin: "30",
                assigneeIds: [],
              }),
          },
          {
            key: "c",
            icon: <Lock className="size-3.5" />,
            tooltip: "Đóng danh sách",
            severity: "warning",
            visible: (r) => r.status === "open",
            onClick: (r) =>
              act.mutate({ method: "put", url: `${EP}/${r.id}/close` }),
          },
        ]}
        toolbar={{
          show: true,
          align: "between",
          leftContent: (
            <Button
              size="sm"
              onClick={() => setF({ name: "", purpose: "sales", script: "" })}
            >
              <Plus className="size-3.5" /> Tạo danh sách
            </Button>
          ),
        }}
      />
      {view && <Items list={view} onClose={() => setView(null)} />}
      {f && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setF(null)}
          title="Tạo danh sách gọi ra"
          disabled={!f.name.trim()}
          onSubmit={() =>
            act.mutate({
              method: "post",
              url: EP,
              body: { ...f, script: f.script || undefined },
            })
          }
        >
          <Field label="Tên" required>
            <Input
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
            />
          </Field>
          <Field
            label="Mục đích"
            hint="Gọi bán hàng cần khách đồng ý trước; gọi chăm sóc thì không."
          >
            <NativeSelect
              value={f.purpose}
              onChange={(v) => v && setF({ ...f, purpose: v })}
              options={opts(CALL_PURPOSE)}
            />
          </Field>
          <Field label="Lời thoại gợi ý">
            <Textarea
              value={f.script}
              onChange={(e) => setF({ ...f, script: e.target.value })}
            />
          </Field>
        </FormDialog>
      )}
      {add && (
        <FormDialog
          open
          onOpenChange={(o) => !o && setAdd(null)}
          title={`Thêm người vào ${add.list.name}`}
          disabled={
            add.subjectType === "customer"
              ? !add.customerGroupId
              : add.leadScoreMin === ""
          }
          onSubmit={() =>
            act.mutate({
              method: "post",
              url: `${EP}/${add.list.id}/items`,
              body: {
                subjectType: add.subjectType,
                customerGroupId:
                  add.subjectType === "customer"
                    ? add.customerGroupId
                    : undefined,
                leadScoreMin:
                  add.subjectType === "lead"
                    ? Number(add.leadScoreMin)
                    : undefined,
                assigneeIds: add.assigneeIds.length
                  ? add.assigneeIds
                  : undefined,
              },
            })
          }
        >
          <Field label="Lấy từ">
            <NativeSelect
              value={add.subjectType}
              onChange={(v) => v && setAdd({ ...add, subjectType: v })}
              options={[
                { value: "customer", label: "Khách hàng theo loại" },
                { value: "lead", label: "Tiềm năng theo điểm" },
              ]}
            />
          </Field>
          {add.subjectType === "customer" ? (
            <Field label="Loại khách hàng" required>
              <RemoteSelect
                url={API_ENDPOINTS.CUSTOMER_GROUP.SELECT_BOX}
                value={add.customerGroupId}
                onChange={(v) => setAdd({ ...add, customerGroupId: v })}
              />
            </Field>
          ) : (
            <Field label="Điểm từ" required>
              <Input
                type="number"
                value={add.leadScoreMin}
                onChange={(e) =>
                  setAdd({ ...add, leadScoreMin: e.target.value })
                }
              />
            </Field>
          )}
          <Field
            label={`Chia cho nhân viên${add.assigneeIds.length ? ` (${add.assigneeIds.length} người)` : ""}`}
            hint="Chọn nhiều người thì chia đều; bỏ trống thì ai cũng gọi được"
          >
            <EmployeeSelect
              value=""
              placeholder="Thêm người gọi"
              onChange={(v) =>
                v &&
                !add.assigneeIds.includes(v) &&
                setAdd({ ...add, assigneeIds: [...add.assigneeIds, v] })
              }
            />
          </Field>
        </FormDialog>
      )}
      <FormDialog
        open={!!skipped}
        onOpenChange={(o) => !o && setSkipped(null)}
        title={`Đã thêm ${skipped?.added ?? 0} người`}
      >
        {Object.entries(skipped?.skipped ?? {}).map(([k, n]) => (
          <div key={k} className="flex justify-between text-sm">
            <span>{BLOCK[k] ?? k}</span>
            <b>{String(n)}</b>
          </div>
        ))}
        {!Object.keys(skipped?.skipped ?? {}).length && (
          <p className="text-sm">Không ai bị bỏ qua.</p>
        )}
      </FormDialog>
    </BaseView>
  );
}
